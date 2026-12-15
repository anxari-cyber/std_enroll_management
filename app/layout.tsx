import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'Student enrollment | Cedar Institute', description: 'Student admission and enrollment management for your training institute.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
