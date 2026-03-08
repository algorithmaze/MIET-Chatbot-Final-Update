import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, GraduationCap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Academics', path: '/academics' },
    { name: 'Placements', path: '/placements' },
    { name: 'Contact', path: '/contact' }
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Logic: 
  // 1. Home + Top: Navy Blue Background (requested fix) + White Text
  // 2. Scrolled/Other Pages: White Background + Navy Blue Text
  const isScrolledOrOther = scrolled || !isHome;

  // Actually, let's interpret "Navy Blue Color" as likely wanting the background to be Navy Blue
  // to ensure text visibility.
  return (
    <header
      className="fixed top-0 left-0 w-full z-50 transition-all duration-300"
      style={{
        backgroundColor: isScrolledOrOther ? 'rgba(255, 255, 255, 0.98)' : 'var(--primary)',
        boxShadow: isScrolledOrOther ? '0 4px 30px rgba(0, 0, 0, 0.08)' : 'none',
        padding: isScrolledOrOther ? '0.8rem 0' : '1.5rem 0',
        backdropFilter: isScrolledOrOther ? 'blur(10px)' : 'none'
      }}
    >
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* LOGO */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '40px', height: '40px',
            background: isScrolledOrOther ? 'var(--primary)' : 'white', borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: isScrolledOrOther ? 'white' : 'var(--primary)'
          }}>
            <GraduationCap size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: '800', lineHeight: 1, color: isScrolledOrOther ? 'var(--primary)' : '#fff' }}>M.I.E.T.</h1>
            <p style={{ fontSize: '0.7rem', fontWeight: '500', color: isScrolledOrOther ? '#666' : '#ddd', letterSpacing: '1px' }}>ARTS & SCIENCE COLLEGE</p>
          </div>
        </Link>

        {/* DESKTOP NAV */}
        <nav className="desktop-nav" style={{ display: window.innerWidth > 968 ? 'flex' : 'none', gap: '2rem', alignItems: 'center' }}>
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              style={({ isActive }) => ({
                color: isScrolledOrOther ? (isActive ? 'var(--primary)' : '#333') : (isActive ? '#fff' : '#eee'),
                fontWeight: isActive ? '700' : '500',
                fontSize: '0.95rem',
                position: 'relative'
              })}
            >
              {link.name}
            </NavLink>
          ))}

        </nav>

        {/* MOBILE TOGGLE */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            display: window.innerWidth <= 968 ? 'block' : 'none',
            background: 'none',
            border: 'none',
            color: isScrolledOrOther ? 'var(--primary)' : '#fff',
            cursor: 'pointer'
          }}
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* MOBILE NAV OVERLAY */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={{
              position: 'absolute', top: '100%', left: 0, width: '100%',
              background: 'white', borderTop: '1px solid #eee',
              padding: '2rem', boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
            }}
          >
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {navLinks.map((link) => (
                <NavLink
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  style={({ isActive }) => ({
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    color: isActive ? 'var(--primary)' : '#444'
                  })}
                >
                  {link.name}
                </NavLink>
              ))}

            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
