/**
 * Root Layout
 */

import { ReactNode } from 'react'
import { AuthProvider } from '@/auth/useAuth'
import './globals.css'

export const metadata = {
  title: 'Sistem POS Klinik Multi-Cabang',
  description: 'Sistem Point of Sale untuk Klinik Multi-Cabang',
}

export default function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
