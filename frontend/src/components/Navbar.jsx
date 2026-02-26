import { Wifi, Menu, LogOut } from "lucide-react";
import { useEffect } from "react";
import { useState } from "react";

function Navbar({session, setSession, page, setPage}) {
      const [isMenuOpen, setIsMenuOpen] = useState(null);

      useEffect(() => {
            const savedSession = localStorage.getItem('bridgenet_session');
            if(savedSession) {
                  setSession(JSON.parse(savedSession));
                  setPage('dashboard');
            }
      }, []);

 

      return (
                <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setPage('portal')}>
              <div className="bg-green-600 p-1.5 rounded-lg shadow-lg shadow-green-200">
                <Wifi className="text-white" size={20} />
              </div>
              <span className="text-xl font-black tracking-tighter text-slate-800">SURE<span className="text-green-600">LINK</span></span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-600">
              <button onClick={() => setPage('portal')} className={page === 'portal' ? 'text-green-600' : ''}>Home</button>
              {session && <button onClick={() => setPage('dashboard')} className={page === 'dashboard' ? 'text-green-600' : ''}>Dashboard</button>}
              <button onClick={() => setPage('admin')} className={page === 'admin' ? 'text-green-600' : ''}>Admin</button>
              {session ? (
                <button onClick={handleLogout} className="bg-slate-100 px-4 py-2 rounded-full hover:bg-red-50 hover:text-red-600 transition-colors flex items-center gap-2">
                  <LogOut size={16} /> Logout
                </button>
              ) : (
                <button onClick={() => setPage('portal')} className="bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700 shadow-md">Get Connected</button>
              )}
            </div>

            {/* Mobile Toggle */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)}>{isMenuOpen ? <X /> : <Menu />}</button>
            </div>
          </div>
        </div>
      </nav>
      )
}

export default Navbar;