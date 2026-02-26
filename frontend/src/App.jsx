
import { useState } from "react";
import AdminPanel from "./components/AdminPanel";
import CaptivePortal from "./components/CaptivePortal";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import UserDashboard from "./components/UserDashboard";
import SignupForm from "./components/SignupForm";

function App() {

       const [page, setPage] = useState('dashboard');
       const [session, setSession] = useState(null);

         const handleLogin = (userData) => {
    setSession(userData);
    localStorage.setItem('bridgenet_session', JSON.stringify(userData));
    setPage('dashboard');
  };

       const handleLogout = () => {
            localStorage.removeItem('bridgenet_session');
            setSession(null);
            setPage('portal');
      }

        return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-green-100 selection:text-green-900">
      <Navbar session={session} setSession={setSession} page={page} setPage={setPage} />
  

      <main className="transition-all duration-300">
        {page === 'portal' && <CaptivePortal onLogin={handleLogin} />}
        {page === 'dashboard' && <UserDashboard session={session} onLogout={handleLogout} />}
        {page === 'admin' && <AdminPanel onBack={() => setPage('dashboard')} />}
      </main>

      <Footer />
      <SignupForm />
    </div>
  );
}

export default App;