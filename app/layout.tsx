import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'NEON-CHAT | Central Uplink',
  description: '100% Serverless P2P Terminal Network',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* CRT scanline overlay */}
        <div className="crt-overlay" />
        {/* Animated background */}
        <div className="bg-scene">
          <div className="bg-grid" />
        </div>
        {children}
      </body>
    </html>
  );
}
