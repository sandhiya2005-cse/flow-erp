# FlowERP 🚀

FlowERP is a comprehensive, modern Enterprise Resource Planning (ERP) web application designed specifically to streamline the end-to-end operations of manufacturing businesses (e.g., Shiv Furniture Works). 

Built with a stunning, highly responsive "glassmorphism" aesthetic, FlowERP flawlessly connects Sales, Procurement, Manufacturing, Inventory, and Executive Management into a single, unified ecosystem.

[![FlowERP Dashboard Preview](docs/flow-erp-preview.png)](docs/flow-erp-demo.webm)

## 🎥 Demo Video

- **[Watch Live Walkthrough Video (`docs/flow-erp-demo.webm`)](docs/flow-erp-demo.webm)** — 1m 55s end-to-end walkthrough of FlowERP (Sign-in, Executive Dashboard, Analytics, Reports, Products, Sales Orders, Purchase Orders, Procurement Queue, Manufacturing, Inventory, Stock Ledger, Audit Logs, and User Management).

---

## 🏗️ Tech Stack

FlowERP is built using a bleeding-edge, full-stack JavaScript ecosystem to ensure maximum performance, security, and developer experience.

### Core Architecture
- **Framework:** [Next.js 14](https://nextjs.org/) (App Router)
- **Language:** [TypeScript](https://www.typescriptlang.org/) for end-to-end type safety
- **Database:** PostgreSQL (hosted on [Neon Serverless](https://neon.tech/))
- **ORM:** [Prisma v7](https://www.prisma.io/) (utilizing `@prisma/adapter-pg` for optimal edge compatibility)

### Authentication & Security
- **Auth:** [NextAuth.js v4](https://next-auth.js.org/) (Credentials Provider)
- **Password Hashing:** `bcryptjs`
- **Route Protection:** Next.js Middleware + Role-Based Access Control (RBAC)

### Frontend & UI
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) + Vanilla CSS (Custom Glassmorphism UI)
- **Data Validation:** [Zod](https://zod.dev/) + React Hook Form
- **Data Visualization:** [Recharts](https://recharts.org/)
- **Notifications:** [Sonner](https://sonner.emilkowal.ski/) (Toast notifications)

---

## 🌟 Key Modules & Features

### 1. 🛡️ Role-Based Access Control (RBAC)
FlowERP operates on a strict, department-based permission system to ensure data security and operational focus.
- **Admin:** Manages the entire ERP system, users, master data, and system audit logs.
- **Owner:** Executive access to the Dashboard, Analytics, and Business Health Reports.
- **Sales:** Manages Customer profiles, Sales Orders, and tracks delivery statuses.
- **Purchase:** Manages Vendors, Purchase Orders, and the automated Procurement Queue.
- **Manufacturing:** Controls Bill of Materials (BoM), Manufacturing Orders, and Assembly workflows.
- **Inventory:** Oversees the Stock Ledger, warehouse operations, and material movements.

### 2. 📦 Demand-to-Delivery Procurement Engine
A smart procurement engine that automatically detects shortages when a Sales Order is placed. It seamlessly routes requirements to either:
- **Make-To-Stock (MTS) / Purchase:** Drops items directly into the Procurement Queue for the Purchase team.
- **Make-To-Order (MTO) / Manufacture:** Generates automated Manufacturing Orders based on complex Bill of Materials (BoM).

### 3. 🏭 Manufacturing & Bill of Materials (BoM)
A robust production module that allows engineers to define raw material requirements for finished goods. When a Manufacturing Order starts, the system automatically checks the Stock Ledger to reserve necessary components and tracks production through distinct Work Orders (e.g., Assembly, Painting, Packing).

### 4. 📊 Live Inventory & Stock Ledger
All material movements (Purchases, Sales, Manufacturing Consumption, and Production) are recorded immutably in a centralized Stock Ledger. The system calculates real-time `onHandQty` and `reservedQty` to prevent overselling.

### 5. 🔍 System Audit Logs
A highly secure, admin-only Audit Log that tracks every critical system action (`CREATE`, `UPDATE`, `DELETE`). It records the exact timestamp, the user responsible, and the entity modified, ensuring complete operational transparency.

---

## 🛠️ Local Development Setup

To run FlowERP locally, follow these steps:

### 1. Clone the repository
```bash
git clone https://github.com/sandhiya2005-cse/flow-erp.git
cd flow-erp
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory and add the following variables:
```env
# PostgreSQL Database URL
DATABASE_URL="postgres://user:password@host/database"

# NextAuth Configuration
NEXTAUTH_SECRET="generate-a-secure-random-string-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Setup the Database
Push the Prisma schema to your database and generate the client:
```bash
npx prisma db push
npx prisma generate
```

### 5. Seed the Database
Populate the database with the default roles, master data, and demo accounts:
```bash
npx prisma db seed
```
*(The seed script generates demo accounts like `admin@flowerp.com`, `sales@flowerp.com`, etc. The default password for all seed accounts is usually `[role]123` e.g., `admin123`)*

### 6. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to access the application.

---

## 🔒 Security Notes
- New users who register themselves via the `/register` page are automatically assigned an `UNASSIGNED` role and placed in a pending state. They cannot access the system until an Administrator explicitly assigns them a department role via the Users panel.
- The built-in `admin@flowerp.com` account is locked from accidental deletion or role demotion.

---
*Built with ❤️ for modern manufacturing workflows.*