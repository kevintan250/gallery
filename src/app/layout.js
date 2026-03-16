import { Syne } from 'next/font/google'
import '@/styles/globals.css'
import { TransitionProvider } from '@/context/TransitionContext'
import DynamicIsland from '@/components/DynamicIsland/DynamicIsland'
import WashOverlay from '@/components/WashOverlay/WashOverlay'

const syne = Syne({
  subsets: ['latin'],
  variable: '--syne',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
})

export const metadata = {
  title: 'Gallery — Cyanotype Portfolio',
  description: 'A photography portfolio inspired by the cyanotype darkroom process',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={syne.variable}>
      <body>
        <TransitionProvider>
          <DynamicIsland />
          <WashOverlay />
          {children}
        </TransitionProvider>
      </body>
    </html>
  )
}
