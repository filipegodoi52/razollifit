import './globals.css';
import { ReactNode } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthProvider';
import { Inter } from 'next/font/google';

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter'
});

export const metadata = {
  title: 'FitCoach Pro - Academia Digital',
  description: 'Plataforma completa para professores e alunos de academia',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg'
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${inter.variable} font-sans bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white min-h-screen antialiased`}>
        <AuthProvider>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1A1A1B',
                color: '#ffffff',
                border: '1px solid #252527',
                borderRadius: '12px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
              },
              success: {
                iconTheme: {
                  primary: '#B5FF00',
                  secondary: '#1A1A1B'
                }
              },
              error: {
                iconTheme: {
                  primary: '#EF4444',
                  secondary: '#1A1A1B'
                }
              }
            }}
          />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
