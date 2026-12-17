/**
 * PROCUREMENT ENGINE — The heart of FlowERP
 * 
 * This module contains all core business logic for the ERP system.
 * Every function runs inside a Prisma transaction for data integrity.
 * 
 * Key flows:
 * - onSalesOrderConfirm: check stock → reserve → auto-create MO/PO on shortage
 * - onManufacturingOrderComplete: consume components → produce finished goods
 * - onPurchaseOrderReceive: add stock from vendor delivery
 * - onSalesOrderDeliver: deduct stock → unreserve → final delivery
 */

import prisma from './prisma'
import { Prisma, Product } from '@prisma/client'

// ─── HELPERS ───────────────────────────────────────────────

export function freeQty(product: { onHandQty: Prisma.Decimal | number; reservedQty: Prisma.Decimal | number }): number {
  return Number(product.onHandQty) - Number(product.reservedQty)
}

async function generateOrderNo(prefix: string): Promise<string> {
  const count = await prisma.$queryRaw<[{ count: bigint }]>`
    SELECT COUNT(*) as count FROM (
      SELECT id FROM "SalesOrder" WHERE "orderNo" LIKE ${prefix + '%'}
      UNION ALL
      SELECT id FROM "PurchaseOrder" WHERE "orderNo" LIKE ${prefix + '%'}
      UNION ALL
      SELECT id FROM "ManufacturingOrder" WHERE "orderNo" LIKE ${prefix + '%'}
    ) combined
  `.catch(() => [{ count: BigInt(0) }])
  
  const num = Number(count[0].count) + 1
  return `${prefix}-${String(num).padStart(4, '0')}`
}

export async function getNextOrderNo(type: 'SO' | 'PO' | 'MO'): Promise<string> {
  let prefix = type
  let table: string
  
  switch(type) {
    case 'SO':
      table = 'SalesOrder'
      break
    case 'PO':
      table = 'PurchaseOrder'
      break
    case 'MO':
      table = 'ManufacturingOrder'
      break
  }
  
  const lastOrder = await (prisma as any)[table].findFirst({
    orderBy: { createdAt: 'desc' },
    select: { orderNo: true },
  })
  
  if (!lastOrder) {
    return `${prefix}-0001`
  }
  
  const lastNum = parseInt(lastOrder.orderNo.split('-')[1]) || 0
  return `${prefix}-${String(lastNum + 1).padStart(4, '0')}`
}

// ─── STOCK MANAGEMENT ──────────────────────────────────────

export async function reserveStock(
  tx: Prisma.TransactionClient,
  productId: string,
  qty: number
): Promise<void> {
  await tx.product.update({
    where: { id: productId },
    data: {
      reservedQty: { increment: qty },
    },
  })
}

export async function unreserveStock(
  tx: Prisma.TransactionClient,
  productId: string,
  qty: number
): Promise<void> {
  await tx.product.update({
    where: { id: productId },
    data: {
      reservedQty: { decrement: qty },
    },
  })
}

export async function addStock(
  tx: Prisma.TransactionClient,
  productId: string,
  qty: number
): Promise<void> {
  await tx.product.update({
    where: { id: productId },
    data: {
      onHandQty: { increment: qty },
    },
  })
}

export async function deductStock(
  tx: Prisma.TransactionClient,
  productId: string,
  qty: number
): Promise<void> {
  await tx.product.update({
    where: { id: productId },
    data: {
      onHandQty: { decrement: qty },
    },
  })
}

export async function writeLedger(
  tx: Prisma.TransactionClient,
  productId: string,
  quantity: number,
  movementType: string,
  reference: string,
  description?: string
): Promise<void> {
  await tx.stockLedger.create({
    data: {
      productId,
      quantity,
      movementType,
      reference,
      description,
    },
  })
}

// ─── CORE BUSINESS LOGIC ───────────────────────────────────

/**
 * ON SALES ORDER CONFIRM
 * 
 * For each line in the SO:
 * 1. Check freeQty (onHand - reserved)
 * 2. Reserve whatever is available
 * 3. For shortages:
 *    - If product.procurementType == MANUFACTURE → auto-create Manufacturing Order
 *    - If product.procurementType == PURCHASE → auto-create Purchase Order
 * 4. Write ledger entries
 * 5. Update SO status to CONFIRMED
 */
export async function onSalesOrderConfirm(soId: string) {
  return await prisma.$transaction(async (tx) => {
    const so = await tx.salesOrder.findUniqueOrThrow({
      where: { id: soId },
      include: {
        lines: {
          include: {
            product: {
              include: {
                vendor: true,
                bom: {
                  include: {
                    components: true,
                    operations: { orderBy: { sequence: 'asc' } },
                  },
                },
              },
            },
          },
        },
      },
    })

    if (so.status !== 'DRAFT') {
      throw new Error(`Sales Order ${so.orderNo} is not in DRAFT status`)
    }

    const shortages: Array<{
      product: any
      shortage: number
      reserved: number
    }> = []

    // Process each line
    for (const line of so.lines) {
      const product = line.product
      const available = freeQty(product)
      const needed = Number(line.quantity)

      if (available >= needed) {
        // Full stock available — reserve it all
        await reserveStock(tx, product.id, needed)
        await writeLedger(tx, product.id, -needed, 'RESERVE', so.orderNo,
          `Reserved ${needed} ${product.unit} for ${so.orderNo}`)
      } else {
        // Partial or no stock — reserve what we can, record shortage
        const toReserve = Math.max(0, available)
        if (toReserve > 0) {
          await reserveStock(tx, product.id, toReserve)
          await writeLedger(tx, product.id, -toReserve, 'RESERVE', so.orderNo,
            `Reserved ${toReserve} ${product.unit} for ${so.orderNo} (partial)`)
        }

        const shortage = needed - toReserve
        shortages.push({ product, shortage, reserved: toReserve })

        // AUTO-CREATE MO or PO based on procurement type
        if (product.procurementType === 'MANUFACTURE') {
          const moOrderNo = await getNextOrderNo('MO')
          
          let bomId = product.bom?.id
          let operations = product.bom?.operations || []

          if (!bomId) {
            // Auto-create a default empty BoM with an Assembly operation
            const defaultBom = await tx.boM.create({
              data: {
                productId: product.id,
                operations: {
                  create: [
                    { name: 'Assembly', duration: 60, sequence: 1 },
                  ],
                },
              },
              include: {
                operations: { orderBy: { sequence: 'asc' } },
              },
            })
            bomId = defaultBom.id
            operations = defaultBom.operations
          }

          await tx.manufacturingOrder.create({
            data: {
              orderNo: moOrderNo,
              productId: product.id,
              quantity: shortage,
              bomId: bomId,
              status: 'CONFIRMED',
              sourceRef: so.id,
              workOrders: {
                create: operations.map((op: any) => ({
                  name: op.name,
                  status: 'PENDING',
                  sequence: op.sequence,
                })),
              },
            },
          })

          await writeLedger(tx, product.id, 0, 'MFG_PRODUCE', moOrderNo,
            `Auto-created MO for ${shortage} ${product.unit} (shortage from ${so.orderNo})`)

        } else if (product.procurementType === 'PURCHASE') {
          const poOrderNo = await getNextOrderNo('PO')
          
          // Find or use default vendor
          const vendorId = product.vendorId
          if (!vendorId) {
            // Create a generic vendor if none exists
            const vendor = await tx.vendor.findFirst() || await tx.vendor.create({
              data: { name: 'Default Vendor' },
            })
            
            await tx.purchaseOrder.create({
              data: {
                orderNo: poOrderNo,
                vendorId: vendor.id,
                status: 'DRAFT',
                sourceRef: so.id,
                totalAmount: shortage * Number(product.costPrice),
                lines: {
                  create: {
                    productId: product.id,
                    quantity: shortage,
                    unitPrice: product.costPrice,
                    total: shortage * Number(product.costPrice),
                  },
                },
              },
            })
          } else {
            await tx.purchaseOrder.create({
              data: {
                orderNo: poOrderNo,
                vendorId: vendorId,
                status: 'DRAFT',
                sourceRef: so.id,
                totalAmount: shortage * Number(product.costPrice),
                lines: {
                  create: {
                    productId: product.id,
                    quantity: shortage,
                    unitPrice: product.costPrice,
                    total: shortage * Number(product.costPrice),
                  },
                },
              },
            })
          }

          await writeLedger(tx, product.id, 0, 'PURCHASE', poOrderNo,
            `Auto-created PO for ${shortage} ${product.unit} (shortage from ${so.orderNo})`)
        }
      }
    }

    // Update SO status
    await tx.salesOrder.update({
      where: { id: soId },
      data: { status: 'CONFIRMED' },
    })

    return { shortages, orderNo: so.orderNo }
  }, { timeout: 30000 })
}

/**
 * ON MANUFACTURING ORDER COMPLETE
 * 
 * 1. Fetch BoM components
 * 2. Deduct component stock (component.quantity * mo.quantity)
 * 3. Write MFG_CONSUME ledger entries for each component
 * 4. Add finished goods stock
 * 5. Write MFG_PRODUCE ledger entry
 */
export async function onManufacturingOrderComplete(moId: string) {
  return await prisma.$transaction(async (tx) => {
    const mo = await tx.manufacturingOrder.findUniqueOrThrow({
      where: { id: moId },
      include: {
        product: true,
      },
    })

    if (mo.status !== 'CONFIRMED' && mo.status !== 'IN_PROGRESS') {
      throw new Error(`Manufacturing Order ${mo.orderNo} cannot be completed from status ${mo.status}`)
    }

    // Fetch BoM with components
    const bom = await tx.boM.findUniqueOrThrow({
      where: { id: mo.bomId },
      include: {
        components: {
          include: { product: true },
        },
      },
    })

    const moQty = Number(mo.quantity)

    // Consume components
    for (const component of bom.components) {
      const consumeQty = Number(component.quantity) * moQty

      // Check if enough stock exists
      const componentProduct = await tx.product.findUniqueOrThrow({
        where: { id: component.productId },
      })
      
      if (Number(componentProduct.onHandQty) < consumeQty) {
        throw new Error(
          `Insufficient stock for ${componentProduct.name}: need ${consumeQty}, have ${componentProduct.onHandQty}`
        )
      }

      await deductStock(tx, component.productId, consumeQty)
      await writeLedger(tx, component.productId, -consumeQty, 'MFG_CONSUME', mo.orderNo,
        `Consumed ${consumeQty} ${componentProduct.unit} for manufacturing ${mo.product.name}`)
    }

    // Produce finished goods
    await addStock(tx, mo.productId, moQty)
    await writeLedger(tx, mo.productId, moQty, 'MFG_PRODUCE', mo.orderNo,
      `Produced ${moQty} ${mo.product.unit} of ${mo.product.name}`)

    // Update MO status
    await tx.manufacturingOrder.update({
      where: { id: moId },
      data: { status: 'COMPLETED' },
    })

    // Update all work orders to COMPLETED
    await tx.workOrder.updateMany({
      where: { moId: moId },
      data: { status: 'COMPLETED' },
    })

    return { orderNo: mo.orderNo, produced: moQty }
  }, { timeout: 30000 })
}

/**
 * ON PURCHASE ORDER RECEIVE
 * 
 * 1. Add stock for each line
 * 2. Write PURCHASE ledger entries
 * 3. Update PO status
 */
export async function onPurchaseOrderReceive(poId: string) {
  return await prisma.$transaction(async (tx) => {
    const po = await tx.purchaseOrder.findUniqueOrThrow({
      where: { id: poId },
      include: {
        lines: {
          include: { product: true },
        },
      },
    })

    if (po.status !== 'CONFIRMED') {
      throw new Error(`Purchase Order ${po.orderNo} is not in CONFIRMED status`)
    }

    for (const line of po.lines) {
      const qty = Number(line.quantity)
      await addStock(tx, line.productId, qty)
      await writeLedger(tx, line.productId, qty, 'PURCHASE', po.orderNo,
        `Received ${qty} ${line.product.unit} of ${line.product.name} from vendor`)
    }

    await tx.purchaseOrder.update({
      where: { id: poId },
      data: { status: 'RECEIVED' },
    })

    return { orderNo: po.orderNo }
  }, { timeout: 30000 })
}

/**
 * ON SALES ORDER DELIVER
 * 
 * 1. Deduct stock for each line
 * 2. Unreserve for each line
 * 3. Write SALE ledger entries
 * 4. Update SO status to DELIVERED
 */
export async function onSalesOrderDeliver(soId: string) {
  return await prisma.$transaction(async (tx) => {
    const so = await tx.salesOrder.findUniqueOrThrow({
      where: { id: soId },
      include: {
        lines: {
          include: { product: true },
        },
      },
    })

    if (so.status !== 'CONFIRMED') {
      throw new Error(`Sales Order ${so.orderNo} is not in CONFIRMED status`)
    }

    for (const line of so.lines) {
      const qty = Number(line.quantity)
      const product = line.product

      // Check if we have enough stock to deliver
      if (Number(product.onHandQty) < qty) {
        throw new Error(
          `Insufficient stock for ${product.name}: need ${qty}, have ${product.onHandQty}`
        )
      }

      await deductStock(tx, product.id, qty)
      await unreserveStock(tx, product.id, qty)
      await writeLedger(tx, product.id, -qty, 'SALE', so.orderNo,
        `Delivered ${qty} ${product.unit} of ${product.name} to customer`)
    }

    await tx.salesOrder.update({
      where: { id: soId },
      data: { status: 'DELIVERED' },
    })

    return { orderNo: so.orderNo }
  }, { timeout: 30000 })
}
