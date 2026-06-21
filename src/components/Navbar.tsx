import { ShoppingBag, ReceiptText, ShieldCheck, Heart } from 'lucide-react';
import { CartItem } from '../types';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: any) => void;
  cart: CartItem[];
  setIsCartOpen: (open: boolean) => void;
  orderCount: number;
}

export default function Navbar({
  currentView,
  setCurrentView,
  cart,
  setIsCartOpen,
  orderCount
}: NavbarProps) {
  const totalCartItems = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <button
          onClick={() => setCurrentView('shop')}
          className="group flex items-center gap-2 text-left focus:outline-none"
          id="btn-brand-logo"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 font-bold text-white shadow-md shadow-teal-100 transition-all duration-300 group-hover:bg-teal-700">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-sans text-lg font-extrabold tracking-tight text-slate-800 leading-none">
              আমার বাজার
            </h1>
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Amar Bazar E-Shop
            </span>
          </div>
        </button>

        {/* Navigation Elements */}
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={() => setCurrentView('shop')}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              currentView === 'shop'
                ? 'bg-teal-50 text-teal-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
            }`}
            id="nav-shop"
          >
            শপ (Shop)
          </button>

          {/* Past Invoices */}
          <button
            onClick={() => setCurrentView('history')}
            className={`relative cursor-pointer rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors flex items-center gap-1.5 ${
              currentView === 'history'
                ? 'bg-teal-50 text-teal-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
            }`}
            id="nav-history"
          >
            <ReceiptText className="h-4 w-4" />
            <span className="hidden md:inline">ইনভয়েস (Invoices)</span>
            {orderCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-teal-600 px-1 text-[11px] font-bold text-white font-mono">
                {orderCount}
              </span>
            )}
          </button>

          <div className="h-4 w-px bg-slate-200 mx-0.5"></div>

          {/* Cart Icon Toggle Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="group relative cursor-pointer flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm hover:border-slate-300 transition-all"
            aria-label="Cart"
            id="btn-navbar-cart"
          >
            <ShoppingBag className="h-5 w-5 text-slate-700 transition-transform group-hover:scale-105" />
            {totalCartItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-black text-white shadow-sm ring-2 ring-white animate-bounce">
                {totalCartItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
