import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: '福岡冬日旅行手帖｜2027', description: '兩組旅客的福岡冬季旅行共編手冊' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="zh-Hant"><body>{children}</body></html>; }
