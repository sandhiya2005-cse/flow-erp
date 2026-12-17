import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const user = await prisma.user.findUnique({
    where: { email: 'admin@flowerp.com' }
  })
  if (!user) {
    console.log('User not found!')
    return
  }
  console.log('User found:', user.email)
  console.log('Hash in DB:', user.password)
  
  const isValid = await bcrypt.compare('admin123', user.password)
  console.log('Password valid?:', isValid)
  
  const testHash = await bcrypt.hash('admin123', 12)
  console.log('New hash for admin123:', testHash)
  console.log('Is new hash valid?:', await bcrypt.compare('admin123', testHash))
}

main().finally(() => prisma.$disconnect())
