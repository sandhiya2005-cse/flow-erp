import 'dotenv/config'
import { prisma } from '../src/lib/prisma'
import { hash } from 'bcryptjs'

async function main() {
  console.log('🌱 Seeding FlowERP database...')

  // Clear existing seed data to allow re-seeding without unique constraint errors
  console.log('🧹 Clearing old data...')
  await prisma.auditLog.deleteMany()
  await prisma.stockLedger.deleteMany()
  await prisma.workOrder.deleteMany()
  await prisma.manufacturingOrder.deleteMany()
  await prisma.purchaseOrderLine.deleteMany()
  await prisma.purchaseOrder.deleteMany()
  await prisma.salesOrderLine.deleteMany()
  await prisma.salesOrder.deleteMany()
  await prisma.boMOperation.deleteMany()
  await prisma.boMComponent.deleteMany()
  await prisma.boM.deleteMany()
  await prisma.product.deleteMany()
  await prisma.vendor.deleteMany()
  await prisma.customer.deleteMany()
  console.log('🧹 Old data cleared.')

  // ─── USERS ──────────────────────────────────────────────
  const adminPassword = await hash('admin123', 12)
  const ownerPassword = await hash('owner123', 12)
  const salesPassword = await hash('sales123', 12)
  const purchasePassword = await hash('purchase123', 12)
  const manufacturingPassword = await hash('mfg123', 12)
  const inventoryPassword = await hash('inventory123', 12)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@flowerp.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@flowerp.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  })

  const owner = await prisma.user.upsert({
    where: { email: 'owner@flowerp.com' },
    update: {},
    create: {
      name: 'Shiv (Owner)',
      email: 'owner@flowerp.com',
      password: ownerPassword,
      role: 'OWNER',
    },
  })

  const salesUser = await prisma.user.upsert({
    where: { email: 'sales@flowerp.com' },
    update: {},
    create: {
      name: 'Anita Sales',
      email: 'sales@flowerp.com',
      password: salesPassword,
      role: 'SALES',
    },
  })

  const purchaseUser = await prisma.user.upsert({
    where: { email: 'purchase@flowerp.com' },
    update: {},
    create: {
      name: 'Ravi Purchase',
      email: 'purchase@flowerp.com',
      password: purchasePassword,
      role: 'PURCHASE',
    },
  })

  const manufacturingUser = await prisma.user.upsert({
    where: { email: 'mfg@flowerp.com' },
    update: {},
    create: {
      name: 'Meera Manufacturing',
      email: 'mfg@flowerp.com',
      password: manufacturingPassword,
      role: 'MANUFACTURING',
    },
  })

  const inventoryUser = await prisma.user.upsert({
    where: { email: 'inventory@flowerp.com' },
    update: {},
    create: {
      name: 'Kiran Inventory',
      email: 'inventory@flowerp.com',
      password: inventoryPassword,
      role: 'INVENTORY',
    },
  })

  console.log('✓ Users created:', admin.email, owner.email, salesUser.email, purchaseUser.email, manufacturingUser.email, inventoryUser.email)

  // ─── CUSTOMER ───────────────────────────────────────────
  const customer = await prisma.customer.create({
    data: {
      name: 'Rajesh Furniture Mall',
      email: 'rajesh@furnituremail.com',
      phone: '+91 98765 43210',
      address: '42, Industrial Area, Ahmedabad, Gujarat',
    },
  })

  const customer2 = await prisma.customer.create({
    data: {
      name: 'Modern Home Interiors',
      email: 'contact@modernhome.in',
      phone: '+91 87654 32109',
      address: '15, MG Road, Bangalore, Karnataka',
    },
  })

  const customer3 = await prisma.customer.create({
    data: {
      name: 'Apex Office Supplies',
      email: 'orders@apexoffices.com',
      phone: '+91 91234 56789',
      address: 'Plot 7A, Tech Zone, Sector 62, Noida, Uttar Pradesh',
    },
  })

  const customer4 = await prisma.customer.create({
    data: {
      name: 'Royal Oak Furniture',
      email: 'info@royaloak.co.in',
      phone: '+91 88990 11223',
      address: 'G-10, Galleria Market, DLF Phase 4, Gurgaon, Haryana',
    },
  })

  const customer5 = await prisma.customer.create({
    data: {
      name: 'Comfort Living Spaces',
      email: 'support@comfortliving.com',
      phone: '+91 77665 54433',
      address: 'Shop No. 5, Link Road, Andheri West, Mumbai, Maharashtra',
    },
  })

  const customer6 = await prisma.customer.create({
    data: {
      name: 'Metro Tech Park Services',
      email: 'procurement@metrotech.in',
      phone: '+91 66554 43322',
      address: 'Phase 2, IT Corridor, OMR, Chennai, Tamil Nadu',
    },
  })

  console.log('✓ Customers created')

  // ─── VENDOR ─────────────────────────────────────────────
  const vendor = await prisma.vendor.create({
    data: {
      name: 'Gujarat Wood & Hardware Supply',
      email: 'sales@gwhs.com',
      phone: '+91 76543 21098',
      address: '88, GIDC Estate, Vadodara, Gujarat',
    },
  })

  const vendor2 = await prisma.vendor.create({
    data: {
      name: 'Steel & Screws Co.',
      email: 'orders@steelscrews.in',
      phone: '+91 65432 10987',
      address: '12, Hardware Lane, Rajkot, Gujarat',
    },
  })

  const vendor3 = await prisma.vendor.create({
    data: {
      name: 'Bharat Timber & Logs',
      email: 'timber@bharat.in',
      phone: '+91 99887 76655',
      address: '15, Timber Market, Nagpur, Maharashtra',
    },
  })

  const vendor4 = await prisma.vendor.create({
    data: {
      name: 'Fine Polish & Lacquer Solutions',
      email: 'polish@finelacquers.com',
      phone: '+91 88776 65544',
      address: '48, Chemical Zone, GIDC, Ankleshwar, Gujarat',
    },
  })

  const vendor5 = await prisma.vendor.create({
    data: {
      name: 'Apex Fasteners Ltd',
      email: 'fasteners@apex.com',
      phone: '+91 77665 54433',
      address: 'Industrial Estate, Sector 4, IMT Fasteners, Manesar, Haryana',
    },
  })

  const vendor6 = await prisma.vendor.create({
    data: {
      name: 'Supreme Packaging Supplies',
      email: 'pkg@supremepack.co.in',
      phone: '+91 66554 43322',
      address: 'Plot 22, Packaging Zone, Vasai, Maharashtra',
    },
  })

  console.log('✓ Vendors created')

  // ─── PRODUCTS ───────────────────────────────────────────

  // Raw materials (PURCHASE type)
  const tableLeg = await prisma.product.create({
    data: {
      name: 'Table Leg (Teak)',
      sku: 'RM-LEG-001',
      costPrice: 250,
      salePrice: 350,
      category: 'Raw Material',
      unit: 'PCS',
      procurementStrategy: 'MTS',
      procurementType: 'PURCHASE',
      vendorId: vendor.id,
      onHandQty: 10,
      reservedQty: 0,
    },
  })

  const tableTop = await prisma.product.create({
    data: {
      name: 'Table Top (Teak)',
      sku: 'RM-TOP-001',
      costPrice: 1200,
      salePrice: 1500,
      category: 'Raw Material',
      unit: 'PCS',
      procurementStrategy: 'MTS',
      procurementType: 'PURCHASE',
      vendorId: vendor.id,
      onHandQty: 5,
      reservedQty: 0,
    },
  })

  const screws = await prisma.product.create({
    data: {
      name: 'Wood Screws (Pack of 12)',
      sku: 'RM-SCR-001',
      costPrice: 45,
      salePrice: 60,
      category: 'Raw Material',
      unit: 'PACK',
      procurementStrategy: 'MTS',
      procurementType: 'PURCHASE',
      vendorId: vendor2.id,
      onHandQty: 30,
      reservedQty: 0,
    },
  })

  const polish = await prisma.product.create({
    data: {
      name: 'Wood Polish (1L)',
      sku: 'RM-POL-001',
      costPrice: 180,
      salePrice: 250,
      category: 'Raw Material',
      unit: 'BTL',
      procurementStrategy: 'MTS',
      procurementType: 'PURCHASE',
      vendorId: vendor.id,
      onHandQty: 15,
      reservedQty: 0,
    },
  })

  // Finished goods (MANUFACTURE type)
  const woodenTable = await prisma.product.create({
    data: {
      name: 'Wooden Dining Table',
      sku: 'FG-TBL-001',
      costPrice: 3500,
      salePrice: 8500,
      category: 'Finished Good',
      unit: 'PCS',
      procurementStrategy: 'MTO',
      procurementType: 'MANUFACTURE',
      onHandQty: 2,
      reservedQty: 0,
    },
  })

  const woodenChair = await prisma.product.create({
    data: {
      name: 'Wooden Chair',
      sku: 'FG-CHR-001',
      costPrice: 1200,
      salePrice: 3200,
      category: 'Finished Good',
      unit: 'PCS',
      procurementStrategy: 'MTO',
      procurementType: 'MANUFACTURE',
      onHandQty: 5,
      reservedQty: 0,
    },
  })

  const coffeeTable = await prisma.product.create({
    data: {
      name: 'Wooden Coffee Table',
      sku: 'FG-CFT-001',
      costPrice: 2000,
      salePrice: 4500,
      category: 'Finished Good',
      unit: 'PCS',
      procurementStrategy: 'MTO',
      procurementType: 'MANUFACTURE',
      onHandQty: 0,
      reservedQty: 0,
    },
  })

  const woodenSofa = await prisma.product.create({
    data: {
      name: 'Wooden Sofa',
      sku: 'FG-SOF-001',
      costPrice: 5000,
      salePrice: 12000,
      category: 'Finished Good',
      unit: 'PCS',
      procurementStrategy: 'MTO',
      procurementType: 'MANUFACTURE',
      onHandQty: 0,
      reservedQty: 0,
    },
  })

  const bedFrame = await prisma.product.create({
    data: {
      name: 'Wooden Bed Frame',
      sku: 'FG-BED-001',
      costPrice: 4200,
      salePrice: 9500,
      category: 'Finished Good',
      unit: 'PCS',
      procurementStrategy: 'MTO',
      procurementType: 'MANUFACTURE',
      onHandQty: 0,
      reservedQty: 0,
    },
  })

  console.log('✓ Products created')

  // ─── BOM ────────────────────────────────────────────────

  // BoM for Wooden Dining Table: 4 Legs + 1 Top + 12 Screws (1 pack)
  const tableBom = await prisma.boM.create({
    data: {
      productId: woodenTable.id,
      components: {
        create: [
          { productId: tableLeg.id, quantity: 4 },
          { productId: tableTop.id, quantity: 1 },
          { productId: screws.id, quantity: 1 },  // 1 pack of 12
        ],
      },
      operations: {
        create: [
          { name: 'Assembly', duration: 120, sequence: 1 },
          { name: 'Polishing', duration: 60, sequence: 2 },
          { name: 'Quality Check', duration: 30, sequence: 3 },
          { name: 'Packing', duration: 15, sequence: 4 },
        ],
      },
    },
  })

  // BoM for Wooden Chair: 4 Legs + 1 pack Screws
  const chairBom = await prisma.boM.create({
    data: {
      productId: woodenChair.id,
      components: {
        create: [
          { productId: tableLeg.id, quantity: 4 },
          { productId: screws.id, quantity: 1 },
        ],
      },
      operations: {
        create: [
          { name: 'Assembly', duration: 90, sequence: 1 },
          { name: 'Polishing', duration: 45, sequence: 2 },
          { name: 'Packing', duration: 10, sequence: 3 },
        ],
      },
    },
  })

  // BoM for Wooden Coffee Table: 4 Legs + 1 Top + 1 Screws + 1 Polish
  const coffeeTableBom = await prisma.boM.create({
    data: {
      productId: coffeeTable.id,
      components: {
        create: [
          { productId: tableLeg.id, quantity: 4 },
          { productId: tableTop.id, quantity: 1 },
          { productId: screws.id, quantity: 1 },
          { productId: polish.id, quantity: 1 },
        ],
      },
      operations: {
        create: [
          { name: 'Assembly', duration: 60, sequence: 1 },
          { name: 'Polishing', duration: 30, sequence: 2 },
          { name: 'Packing', duration: 10, sequence: 3 },
        ],
      },
    },
  })

  // BoM for Wooden Sofa: 4 Legs + 2 Tops + 2 Screws + 2 Polish
  const sofaBom = await prisma.boM.create({
    data: {
      productId: woodenSofa.id,
      components: {
        create: [
          { productId: tableLeg.id, quantity: 4 },
          { productId: tableTop.id, quantity: 2 },
          { productId: screws.id, quantity: 2 },
          { productId: polish.id, quantity: 2 },
        ],
      },
      operations: {
        create: [
          { name: 'Assembly', duration: 180, sequence: 1 },
          { name: 'Polishing', duration: 90, sequence: 2 },
          { name: 'Quality Check', duration: 30, sequence: 3 },
          { name: 'Packing', duration: 20, sequence: 4 },
        ],
      },
    },
  })

  // BoM for Wooden Bed Frame: 4 Legs + 2 Tops + 2 Screws + 1 Polish
  const bedFrameBom = await prisma.boM.create({
    data: {
      productId: bedFrame.id,
      components: {
        create: [
          { productId: tableLeg.id, quantity: 4 },
          { productId: tableTop.id, quantity: 2 },
          { productId: screws.id, quantity: 2 },
          { productId: polish.id, quantity: 1 },
        ],
      },
      operations: {
        create: [
          { name: 'Assembly', duration: 240, sequence: 1 },
          { name: 'Polishing', duration: 120, sequence: 2 },
          { name: 'Quality Check', duration: 45, sequence: 3 },
          { name: 'Packing', duration: 30, sequence: 4 },
        ],
      },
    },
  })

  console.log('✓ Bills of Materials created')

  console.log('')
  console.log('═══════════════════════════════════════════')
  console.log('  🏭 FlowERP Database Seeded Successfully!')
  console.log('═══════════════════════════════════════════')
  console.log('')
  console.log('  Login credentials:')
  console.log('  ─────────────────')
  console.log('  Admin: admin@flowerp.com / admin123')
  console.log('  Owner: owner@flowerp.com / owner123')
  console.log('  Sales: sales@flowerp.com / sales123')
  console.log('  Purchase: purchase@flowerp.com / purchase123')
  console.log('  Manufacturing: mfg@flowerp.com / mfg123')
  console.log('  Inventory: inventory@flowerp.com / inventory123')
  console.log('')
  console.log('  Demo products:')
  console.log('  ──────────────')
  console.log('  Wooden Dining Table (MTO/MANUFACTURE) - 2 in stock')
  console.log('    BoM: 4 Legs + 1 Top + 1 Screw Pack')
  console.log('  Wooden Chair (MTO/MANUFACTURE) - 5 in stock')
  console.log('    BoM: 4 Legs + 1 Screw Pack')
  console.log('  Table Leg (MTS/PURCHASE) - 10 in stock')
  console.log('  Table Top (MTS/PURCHASE) - 5 in stock')
  console.log('  Wood Screws Pack (MTS/PURCHASE) - 30 in stock')
  console.log('  Wood Polish (MTS/PURCHASE) - 15 in stock')
  console.log('')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('Seed failed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
