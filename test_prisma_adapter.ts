import * as dotenv from 'dotenv'
dotenv.config()

import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'
import * as bcrypt from 'bcryptjs'

async function main() {
  console.log('Testing Prisma PG adapter connection...')
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error('No DATABASE_URL')
  
  const pool = new pg.Pool({ connectionString })
  const adapter = new PrismaPg(pool)
  const prisma = new PrismaClient({ adapter })
  
  const user = await prisma.user.findUnique({
    where: { email: 'admin@flowerp.com' }
  })
  
  if (!user) {
    console.log('User not found!')
    process.exit(1)
  }
  
  console.log('User found:', user.email)
  console.log('Valid password?:', await bcrypt.compare('admin123', user.password))
}

main().catch(console.error)
