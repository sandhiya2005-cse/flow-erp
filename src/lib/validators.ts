import { z } from 'zod'

// ─── PRODUCT ────────────────────────────────────────────────

export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  sku: z.string().min(1, 'SKU is required'),
  costPrice: z.coerce.number().min(0, 'Cost price must be >= 0'),
  salePrice: z.coerce.number().min(0, 'Sale price must be >= 0'),
  category: z.string().default('General'),
  unit: z.string().default('PCS'),
  procurementStrategy: z.enum(['MTS', 'MTO']),
  procurementType: z.enum(['PURCHASE', 'MANUFACTURE']),
  vendorId: z.string().optional().nullable(),
  onHandQty: z.coerce.number().min(0).default(0),
})

export type ProductFormData = z.infer<typeof productSchema>

// ─── BOM ────────────────────────────────────────────────────

export const bomComponentSchema = z.object({
  productId: z.string().min(1, 'Component product is required'),
  quantity: z.coerce.number().min(0.01, 'Quantity must be > 0'),
})

export const bomSchema = z.object({
  components: z.array(bomComponentSchema).min(1, 'At least one component is required'),
})

export type BomFormData = z.infer<typeof bomSchema>

// ─── SALES ORDER ────────────────────────────────────────────

export const salesOrderLineSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  quantity: z.coerce.number().min(1, 'Quantity must be >= 1'),
  unitPrice: z.coerce.number().min(0, 'Unit price must be >= 0'),
})

export const salesOrderSchema = z.object({
  customerId: z.string().min(1, 'Customer is required'),
  lines: z.array(salesOrderLineSchema).min(1, 'At least one line item is required'),
})

export type SalesOrderFormData = z.infer<typeof salesOrderSchema>

// ─── PURCHASE ORDER ─────────────────────────────────────────

export const purchaseOrderLineSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  quantity: z.coerce.number().min(1, 'Quantity must be >= 1'),
  unitPrice: z.coerce.number().min(0, 'Unit price must be >= 0'),
})

export const purchaseOrderSchema = z.object({
  vendorId: z.string().min(1, 'Vendor is required'),
  lines: z.array(purchaseOrderLineSchema).min(1, 'At least one line item is required'),
})

export type PurchaseOrderFormData = z.infer<typeof purchaseOrderSchema>

// ─── MANUFACTURING ORDER ────────────────────────────────────

export const manufacturingOrderSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  quantity: z.coerce.number().min(1, 'Quantity must be >= 1'),
})

export type ManufacturingOrderFormData = z.infer<typeof manufacturingOrderSchema>

// ─── USER ───────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const userSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['ADMIN', 'SALES', 'PURCHASE', 'MANUFACTURING', 'INVENTORY', 'OWNER']),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type UserFormData = z.infer<typeof userSchema>

// ─── CUSTOMER / VENDOR ──────────────────────────────────────

export const customerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
})

export const vendorSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
})
