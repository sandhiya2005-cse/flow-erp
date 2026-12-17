import * as dotenv from 'dotenv'
dotenv.config()

import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Fixing admin user role...')
  
  const user = await prisma.user.update({
    where: { email: 'admin@flowerp.com' },
    data: { role: 'ADMIN' },
  })
  
  console.log('Successfully updated:', user.email, 'to role:', user.role)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
