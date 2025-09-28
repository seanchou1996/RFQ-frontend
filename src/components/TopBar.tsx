'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function TopBar(){
  const p=usePathname();
  const isPro=p?.startsWith('/cockpit');
  return (
    <header className="w-full sticky top-0 z-50 backdrop-blur bg-black/40 border-b border-gray-800">
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
        <div className="text-sm text-gray-400">VND/USDT Neural Liquidity Monitor</div>
        <nav className="flex gap-2">
          <Link href="/" className={`px-3 py-1 rounded ${!isPro?'bg-blue-600 text-white':'bg-gray-800 text-gray-300'}`}>Lite</Link>
          <Link href="/cockpit" className={`px-3 py-1 rounded ${isPro?'bg-blue-600 text-white':'bg-gray-800 text-gray-300'}`}>Pro</Link>
        </nav>
      </div>
    </header>
  );
}
