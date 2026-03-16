import type { Metadata } from 'next'
import './globals.css'
import ScrollSmoothProvider from '@/components/ScrollSmoothProvider'
import DynamicIsland from '@/components/DynamicIsland'
import type { MenuItem } from '@/components/DynamicIsland'

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'A Next.js starter template',
}

const menuItems: MenuItem[] = [
  {
    id: 'home',
    icon: '🏠',
    label: 'Home',
    href: '/',
  },
  {
    id: 'gallery',
    icon: '🖼️',
    label: 'Gallery',
    href: '/gallery',
  },
  {
    id: 'about',
    icon: 'ℹ️',
    label: 'About',
    href: '#about',
  },
]

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <DynamicIsland position="bottom" items={menuItems} />
        <ScrollSmoothProvider>{children}</ScrollSmoothProvider>
      </body>
    </html>
  )
}
