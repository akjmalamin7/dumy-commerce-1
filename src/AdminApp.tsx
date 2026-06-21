import { useState, FormEvent } from 'react';
import { ShieldCheck, Lock, ArrowLeft, ExternalLink } from 'lucide-react';
import AdminDashboard from './components/AdminDashboard';

export default function AdminApp() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('amar_bazar_admin_auth') === 'true';
  });
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (password === 'admin123') {
      setIsAuthenticated(true);
      sessionStorage.setItem('amar_bazar_admin_auth', 'true');
    } else {
      setErrorMsg('ভুল পাসকোড! অনুগ্রহ করে সঠিক পাসকোড প্রদান করুন। (Hint: admin123)');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('amar_bazar_admin_auth');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center px-4 py-12 select-none antialiased">
        <div className="w-full max-w-md bg-slate-800 rounded-3xl border border-slate-700 p-8 shadow-2xl relative overflow-hidden">
          {/* Decorative glowing background accent */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-44 w-44 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="text-center mb-6">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20 shadow-inner mb-4">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <h2 className="font-sans text-xl font-extrabold tracking-tight text-white">
              আমার বাজার এডমিন কন্ট্রোল
            </h2>
            <p className="text-slate-400 text-xs mt-1">
              ম্যানেজমেন্ট ও ডাটাবেজ সুরক্ষার জন্য ব্যাকঅফিস এক্সেস ভেরিফিকেশন।
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 text-center rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-300 font-semibold">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Lock className="h-3 w-3" /> এডমিন সিক্রেট পাসকোড (Admin Passcode)
              </label>
              <input
                type="password"
                placeholder="ডিফল্ট কোড: admin123"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-600 bg-slate-750 text-white px-4 py-3 text-sm focus:border-teal-500 focus:outline-none placeholder-slate-500 font-mono"
                id="admin-passcode-input"
              />
              <span className="text-[10px] text-teal-400/80 block mt-2 leading-relaxed">
                * সংযোগকারী ও ডাটাবেজ মডিউলসমূহ অ্যাক্সেস করার জন্য <code className="font-bold bg-slate-700/50 px-1 py-0.5 rounded text-white">admin123</code> লিখুন।
              </span>
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer bg-teal-500 hover:bg-teal-600 active:bg-teal-700 text-slate-950 font-bold py-3 rounded-xl text-sm transition-all shadow-lg shadow-teal-500/10 focus:outline-none flex justify-center items-center gap-2 mt-2"
              id="admin-login-submit"
            >
              নিরাপদ লগইন (Secure Login)
            </button>
          </form>

          <div className="mt-6 border-t border-slate-700/50 pt-5 flex justify-between items-center text-xs">
            <a
              href="/"
              className="text-slate-400 hover:text-white transition-colors flex items-center gap-1 cursor-pointer font-medium"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> মেইন শপে ফিরে যান
            </a>
            <span className="text-slate-500 font-mono text-[9px] uppercase">
              ERP Secure Shell v2.1
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans select-none antialiased">
      {/* Standalone Admin Header Bar */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 text-slate-950 font-bold shadow-md shadow-teal-500/10">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-sans text-base font-extrabold tracking-tight text-white leading-none">
                আমার বাজার ব্যাকিং পোর্টাল
              </h1>
              <span className="font-mono text-[9.5px] uppercase tracking-widest text-teal-400 font-bold">
                Backoffice System Mode
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Direct consumer website portal checker link */}
            <a
              href="/"
              className="rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white px-3.5 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              লাইভ শপ ভিউ (View Store) <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-rose-600/10 hover:bg-rose-600 text-rose-400 hover:text-white px-3.5 py-1.5 text-xs font-bold transition-all border border-rose-500/20 cursor-pointer"
              id="admin-logout-btn"
            >
              লগআউট (Logout)
            </button>
          </div>
        </div>
      </header>

      {/* Main dashboard viewport representation */}
      <main className="flex-1">
        <AdminDashboard onRefreshProducts={() => {}} />
      </main>

      {/* Admin footer representation */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        <p>© 2026 আমার বাজার (Amar Bazar Hub) | এডমিন ড্যাশবোর্ড ব্যাকঅফিস পোর্টাল।</p>
        <p className="mt-1 font-mono text-[10px] text-teal-400/60 font-medium">
          STABLE | EXPRESS SECURE SUNDARBAN STORAGE GATEWAY | MONGOOSE ENCRYPTED
        </p>
      </footer>
    </div>
  );
}
