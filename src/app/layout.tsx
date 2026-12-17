import type { Metadata } from 'next'
import './globals.css'
import Providers from '@/components/Providers'
import AppShell from '@/components/layout/AppShell'

export const metadata: Metadata = {
  title: 'FlowERP — Shiv Furniture Works',
  description: 'Manufacturing ERP platform connecting Sales, Purchase, Manufacturing, Inventory, and Procurement into one intelligent system.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <AppShell>
            {children}
          </AppShell>
        </Providers>
      </body>
    </html>
  )
}
