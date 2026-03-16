import { Playfair_Display, DM_Sans } from 'next/font/google'
import '@/styles/globals.css'
import { TransitionProvider } from '@/context/TransitionContext'
import DynamicIsland from '@/components/DynamicIsland/DynamicIsland'
import WashOverlay from '@/components/WashOverlay/WashOverlay'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--playfair',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--dm-sans',
  display: 'swap',
})

export const metadata = {
  title: 'Gallery — Cyanotype Portfolio',
  description: 'A photography portfolio inspired by the cyanotype darkroom process',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable}`}>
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
