import './globals.css';
import Link from 'next/link';
import { ReactNode } from 'react';

export const metadata = {
  title: 'CercaEventos',
  description: 'Eventos cerca tuyo en Valdivia y alrededores',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="border-b bg-white">
          <nav className="mx-auto flex max-w-6xl items-center justify-between p-4">
            <Link href="/" className="font-bold">
              CercaEventos
            </Link>
            <div className="flex gap-3 text-sm">
              <Link href="/events/new">Crear</Link>
              <Link href="/profile">Perfil</Link>
              <Link href="/admin">Admin</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl p-4">{children}</main>
      </body>
    </html>
  );
}
