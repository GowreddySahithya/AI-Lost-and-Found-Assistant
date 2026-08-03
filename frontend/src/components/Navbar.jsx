import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Sparkles, Home, LayoutDashboard, PlusCircle, PackageSearch, GitMerge, LogIn, LogOut, UserPlus, Menu, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

/**
 * Main Application Navigation Bar — auth-aware with mobile menu support.
 */
export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const publicLinks = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Browse Items', path: '/items', icon: PackageSearch },
  ];

  const authLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Report Lost', path: '/report-lost', icon: PlusCircle },
    { name: 'Report Found', path: '/report-found', icon: PackageSearch },
    { name: 'My Matches', path: '/matches', icon: GitMerge },
  ];

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const linkClass = (path) =>
    `flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
      isActive(path)
        ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
    }`;

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/60 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center space-x-3 group flex-shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="hidden sm:block">
            <span className="text-lg font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              AI Lost &amp; Found
            </span>
            <span className="block text-[10px] uppercase tracking-wider font-semibold text-indigo-400">
              Assistant
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center space-x-1">
          {publicLinks.map((link) => (
            <Link key={link.path} to={link.path} className={linkClass(link.path)}>
              <link.icon className="w-4 h-4" />
              <span>{link.name}</span>
            </Link>
          ))}
          {isAuthenticated && authLinks.map((link) => (
            <Link key={link.path} to={link.path} className={linkClass(link.path)}>
              <link.icon className="w-4 h-4" />
              <span>{link.name}</span>
            </Link>
          ))}
        </nav>

        {/* Desktop Auth Buttons */}
        <div className="hidden md:flex items-center space-x-2">
          {isAuthenticated ? (
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                  {user?.full_name?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="text-sm text-slate-300 max-w-[120px] truncate">{user?.full_name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all duration-150"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </Link>
              <Link
                to="/register"
                className="flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white transition-all duration-150 shadow-lg shadow-indigo-500/20"
              >
                <UserPlus className="w-4 h-4" />
                <span>Register</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800/60 bg-slate-950/95 backdrop-blur-xl px-4 py-4 space-y-1">
          {publicLinks.map((link) => (
            <Link key={link.path} to={link.path} onClick={() => setMobileOpen(false)} className={linkClass(link.path) + ' w-full'}>
              <link.icon className="w-4 h-4" />
              <span>{link.name}</span>
            </Link>
          ))}
          {isAuthenticated && authLinks.map((link) => (
            <Link key={link.path} to={link.path} onClick={() => setMobileOpen(false)} className={linkClass(link.path) + ' w-full'}>
              <link.icon className="w-4 h-4" />
              <span>{link.name}</span>
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-800/60 space-y-1">
            {isAuthenticated ? (
              <button onClick={handleLogout} className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition">
                <LogOut className="w-4 h-4" />
                <span>Logout ({user?.full_name})</span>
              </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800/50 transition">
                  <LogIn className="w-4 h-4" /><span>Login</span>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 text-white transition">
                  <UserPlus className="w-4 h-4" /><span>Register</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
