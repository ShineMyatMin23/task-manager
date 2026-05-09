import './globals.css'
import AuthProvider from '@/components/SessionProvider'
import ClientLayout from '@/components/ClientLayout'

export const metadata = {
  title: 'TaskFlow',
  description: 'A full-stack task manager built with Next.js',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <ClientLayout>{children}</ClientLayout>
        </AuthProvider>
      </body>
    </html>
  )
}