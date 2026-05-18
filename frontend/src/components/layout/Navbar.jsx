import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Button from "../ui/Button.jsx";
import useAuthStore from "../../store/authStore.js";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = Boolean(token);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAuthAction = () => {
    if (isAuthenticated) {
      logout();
      navigate('/');
    } else {
      navigate('/login');
    }
  };

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'glass py-3' : 'bg-transparent py-5'}`}>
      <div className="container mx-auto px-6 max-w-7xl flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <img
            src="/assets/logo-full.svg"
            alt="Codexa Logo"
            className="h-10 w-auto group-hover:drop-shadow-[0_0_8px_rgba(99,102,241,0.8)] transition-all"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/assets/logo-mark.svg";
            }}
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
           <Link to="/features" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Features</Link>
           <Link to="/leaderboard" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Leaderboard</Link>
           <Link to="/daily" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Daily Problem</Link>
          {isAuthenticated && (
             <Link to="/dashboard" className="text-sm font-medium text-primary-400 hover:text-primary-300 transition-colors">Dashboard</Link>
          )}
           {isAuthenticated && user?.role?.toLowerCase() === "admin" && (
             <Link to="/admin/dashboard" className="text-sm font-medium text-red-400 hover:text-red-300 transition-colors font-mono">Admin Panel</Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {!isAuthenticated && (
            <Link to="/auth/login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Log in</Link>
          )}
          <Button variant="primary" onClick={() => isAuthenticated ? handleAuthAction() : navigate('/auth/signup')}>
            {isAuthenticated ? 'Log out' : 'Sign up'}
          </Button>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-gray-300 hover:text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full glass border-t border-white/5 py-4 px-6 flex flex-col gap-4 shadow-xl">
          <Link to="/features" className="text-gray-300 hover:text-white py-2" onClick={() => setMobileMenuOpen(false)}>Features</Link>
          <Link to="/leaderboard" className="text-gray-300 hover:text-white py-2" onClick={() => setMobileMenuOpen(false)}>Leaderboard</Link>
          <Link to="/app/today" className="text-gray-300 hover:text-white py-2" onClick={() => setMobileMenuOpen(false)}>Daily Problem</Link>
          {!isAuthenticated && (
            <Link to="/auth/login" className="text-gray-300 hover:text-white py-2" onClick={() => setMobileMenuOpen(false)}>Log in</Link>
          )}
          <Button variant="primary" className="mt-2 w-full justify-center" onClick={() => { setMobileMenuOpen(false); isAuthenticated ? handleAuthAction() : navigate('/auth/signup'); }}>
             {isAuthenticated ? 'Log out' : 'Sign up'}
          </Button>
        </div>
      )}
    </header>
  );
};

export default Navbar;
