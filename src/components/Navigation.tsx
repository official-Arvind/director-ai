import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookMarked, BookOpen, Film, LayoutGrid, Sliders, Wand2 } from 'lucide-react';

export default function Navigation() {
  const location = useLocation();

  const links = [
    { to: '/dashboard', label: 'Studio', icon: LayoutGrid },
    { to: '/comic/new', label: 'Comic Book', icon: BookMarked },
    { to: '/vault', label: 'Cast Vault', icon: BookOpen },
    { to: '/config', label: 'Live Canvas', icon: Wand2 },
    { to: '/profile', label: 'Settings', icon: Sliders },
  ];

  return (
    <header className="cinema-nav">
      <div className="cinema-nav-inner">
        <Link to="/" className="cinema-brand">
          <span className="brand-mark">
            <Film size={15} />
          </span>
          <span className="brand-wordmark font-serif">Director.ai</span>
        </Link>

        <nav className="cinema-nav-links" aria-label="Primary navigation">
          {links.map(link => {
            const isActive = location.pathname === link.to;
            const Icon = link.icon;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`cinema-nav-link ${isActive ? 'is-active' : ''}`}
              >
                <Icon size={14} />
                <span>{link.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-underline"
                    className="cinema-nav-underline"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <Link to="/comic/new" className="btn-amber cinema-nav-cta">
          <BookMarked size={13} /> New Comic
        </Link>
      </div>
    </header>
  );
}
