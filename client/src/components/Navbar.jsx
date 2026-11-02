import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag, Heart, User, ShieldCheck, Menu, X,
  LogOut, Search, ChevronDown, Package, Settings, Compass,
} from 'lucide-react';
import { useAuth }     from '../context/AuthContext';
import { useCart }     from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

// ── JOD Logo SVG ──────────────────────────────────────────────
const JODLogo = () => (
  <Link to="/" className="flex items-center gap-2.5 group">
    {/* Icon */}
    <div className="relative w-10 h-10">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jod-gold to-jod-gold-dark flex items-center justify-center shadow-jod-gold-sm group-hover:shadow-jod-gold transition-shadow duration-300">
        <span className="font-display font-black text-black text-xl leading-none">J</span>
      </div>
      <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-jod-gold border-2 border-jod-dark animate-pulse" />
    </div>
    {/* Text */}
    <div className="flex flex-col leading-none">
      <span className="font-display font-black text-xl tracking-[0.08em] gradient-gold">JOD</span>
      <span className="text-[0.55rem] font-semibold tracking-[0.25em] text-jod-slate uppercase">SHOES STORE</span>
    </div>
  </Link>
);

// ── Search Bar ────────────────────────────────────────────────
const SearchBar = ({ onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-3 w-full max-w-lg mx-auto">
      <div className="relative flex-1">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-jod-slate" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search shoes, brands, categories…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="form-input pl-11 pr-4 py-3 text-sm"
        />
      </div>
      <button type="submit" className="btn-gold py-3 px-6 text-xs shrink-0">
        Search
      </button>
      <button type="button" onClick={onClose} className="p-2 text-jod-slate hover:text-white">
        <X className="w-5 h-5" />
      </button>
    </form>
  );
};

// ── Main Navbar ───────────────────────────────────────────────
const Navbar = () => {
  const { user, isAdmin, logout, isGuest } = useAuth();
  const { cartCount, setIsCartOpen } = useCart();
  const { wishlistCount } = useWishlist();

  const [isScrolled, setIsScrolled]           = useState(false);
  const [mobileOpen, setMobileOpen]           = useState(false);
  const [userDropOpen, setUserDropOpen]       = useState(false);
  const [searchOpen, setSearchOpen]           = useState(false);
  const [activeDropdown, setActiveDropdown]   = useState(null);

  const location = useLocation();
  const navigate  = useNavigate();
  const dropRef   = useRef(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserDropOpen(false);
    setActiveDropdown(null);
    setSearchOpen(false);
  }, [location]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setUserDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const navLinks = [
    { name: 'Home',    path: '/' },
    {
      name: 'Men',
      path: '/men',
      sub: [
        { name: 'Sneakers', path: '/sneakers' },
        { name: 'Formal',   path: '/formal' },
        { name: 'Sports',   path: '/sports' },
        { name: 'Casual',   path: '/casual' },
      ],
    },
    {
      name: 'Women',
      path: '/women',
      sub: [
        { name: 'Heels',    path: '/women' },
        { name: 'Casual',   path: '/casual' },
        { name: 'Running',  path: '/running' },
      ],
    },
    { name: 'Kids',    path: '/kids' },
    { name: 'Premium', path: '/premium' },
    { name: 'Sports',  path: '/sports' },
    { name: 'About',   path: '/about' },
    { name: 'Contact', path: '/contact' },
    { name: 'Recommended', path: '/recommended' },
  ];

  const isActive = (path) =>
    path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(path);

  return (
    <>
      {/* Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-md flex items-start justify-center pt-24 px-4">
          <SearchBar onClose={() => setSearchOpen(false)} />
        </div>
      )}

      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${
          isScrolled
            ? 'bg-jod-dark/95 backdrop-blur-xl border-b border-jod-border shadow-card py-3'
            : 'bg-gradient-to-b from-jod-darker/80 to-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">

            {/* Logo */}
            <JODLogo />

            {/* Desktop Navigation */}
            <nav className="hidden xl:flex items-center space-x-1">
              {navLinks.map((link) => (
                <div key={link.name} className="relative group">
                  {link.sub ? (
                    <button
                      className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                        isActive(link.path)
                          ? 'text-jod-gold'
                          : 'text-jod-silver hover:text-white'
                      }`}
                      onMouseEnter={() => setActiveDropdown(link.name)}
                      onMouseLeave={() => setActiveDropdown(null)}
                    >
                      {link.name}
                      <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:rotate-180" />
                    </button>
                  ) : (
                    <Link
                      to={link.path}
                      className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                        isActive(link.path)
                          ? 'text-jod-gold'
                          : 'text-jod-silver hover:text-white'
                      }`}
                    >
                      {link.name}
                    </Link>
                  )}
                  {/* Dropdown */}
                  {link.sub && (
                    <div
                      className="absolute top-full left-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200"
                      onMouseEnter={() => setActiveDropdown(link.name)}
                      onMouseLeave={() => setActiveDropdown(null)}
                    >
                      <div className="glass-panel rounded-2xl py-2 min-w-[180px] border border-jod-border shadow-card">
                        {link.sub.map((s) => (
                          <Link
                            key={s.name}
                            to={s.path}
                            className="block px-5 py-2.5 text-sm text-jod-silver hover:text-jod-gold hover:bg-jod-surface transition-colors"
                          >
                            {s.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-1 sm:gap-2">

              {/* Search */}
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2.5 rounded-full text-jod-silver hover:text-jod-gold hover:bg-jod-surface transition-all"
                title="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="relative p-2.5 rounded-full text-jod-silver hover:text-jod-gold hover:bg-jod-surface transition-all"
                title="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 rounded-full text-jod-silver hover:text-jod-gold hover:bg-jod-surface transition-all"
                title="Cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[1rem] h-4 px-1 bg-jod-gold text-black text-[9px] font-black rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* User Menu */}
              {user ? (
                <div className="relative" ref={dropRef}>
                  <button
                    onClick={() => setUserDropOpen(!userDropOpen)}
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full glass-card hover:border-jod-gold/40 transition-all"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-jod-gold to-jod-gold-dark flex items-center justify-center text-xs font-black text-black">
                      {user.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="hidden sm:inline text-sm font-semibold text-white max-w-[80px] truncate">
                      {user.name?.split(' ')[0]}
                    </span>
                    {isAdmin && <ShieldCheck className="w-3.5 h-3.5 text-jod-gold" />}
                  </button>

                  {userDropOpen && (
                    <div className="absolute right-0 mt-3 w-60 glass-panel rounded-2xl shadow-card border border-jod-border py-1.5 z-50 animate-scale-in">
                      {/* Header */}
                      <div className="px-4 py-3 border-b border-jod-border">
                        <p className="text-xs text-jod-slate">Signed in as</p>
                        <p className="text-sm font-bold text-white truncate">{user.email}</p>
                        {isAdmin && (
                          <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-black uppercase tracking-widest bg-jod-gold/20 text-jod-gold rounded-full border border-jod-gold/30">
                            Administrator
                          </span>
                        )}
                      </div>
                      <div className="py-1.5">
                        {isAdmin ? (
                          <Link
                            to="/admin"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-jod-gold hover:bg-jod-surface transition-colors"
                          >
                            <ShieldCheck className="w-4 h-4" /> Admin Dashboard
                          </Link>
                        ) : (
                          <>
                            <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-jod-silver hover:text-white hover:bg-jod-surface transition-colors">
                              <User className="w-4 h-4" /> My Profile
                            </Link>
                            <Link to="/orders" className="flex items-center gap-3 px-4 py-2.5 text-sm text-jod-silver hover:text-white hover:bg-jod-surface transition-colors">
                              <Package className="w-4 h-4" /> My Orders
                            </Link>
                            <Link to="/wishlist" className="flex items-center gap-3 px-4 py-2.5 text-sm text-jod-silver hover:text-white hover:bg-jod-surface transition-colors">
                              <Heart className="w-4 h-4" /> Wishlist
                            </Link>
                          </>
                        )}
                      </div>
                      <div className="border-t border-jod-border py-1.5">
                        <button
                          onClick={() => { setUserDropOpen(false); logout(); }}
                          className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  {isGuest && (
                    <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-jod-gold/15 text-jod-gold border border-jod-gold/30">
                      <Compass className="w-3 h-3" /> Guest Mode
                    </span>
                  )}
                  <Link to="/login" className="btn-outline-gold py-2 px-4 text-xs">
                    Login
                  </Link>
                  <Link to="/register" className="btn-gold py-2 px-5 text-xs">
                    Sign Up
                  </Link>
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="xl:hidden p-2.5 rounded-xl text-jod-silver hover:text-white hover:bg-jod-surface"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="xl:hidden glass-panel border-t border-jod-border mt-2 px-4 py-6 space-y-1 animate-fade-up">
            {navLinks.map((link) => (
              <div key={link.name}>
                <Link
                  to={link.path}
                  className={`block px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    isActive(link.path)
                      ? 'bg-jod-gold/10 text-jod-gold border border-jod-gold/20'
                      : 'text-jod-silver hover:bg-jod-surface hover:text-white'
                  }`}
                >
                  {link.name}
                </Link>
                {link.sub && (
                  <div className="ml-4 mt-1 space-y-0.5 border-l border-jod-border pl-4">
                    {link.sub.map((s) => (
                      <Link
                        key={s.name}
                        to={s.path}
                        className="block py-2 text-xs text-jod-slate hover:text-jod-gold transition-colors"
                      >
                        {s.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {!user && (
              <div className="pt-4 flex flex-col gap-2">
                <Link to="/register" className="btn-gold text-center py-3">Create Account</Link>
                <Link to="/login"    className="btn-outline-gold text-center py-3">Login</Link>
                <Link
                  to="/admin/login"
                  className="text-center py-2 text-xs text-jod-slate hover:text-jod-gold transition-colors"
                >
                  Admin Portal
                </Link>
              </div>
            )}
          </div>
        )}
      </header>
    </>
  );
};

export default Navbar;
