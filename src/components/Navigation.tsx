import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookMarked, BookOpen, Film, LayoutGrid, Sliders } from 'lucide-react';

export default function Navigation() {
  const location = useLocation();

  const links = [
    { to: '/dashboard', label: 'Library', icon: LayoutGrid },
    { to: '/comic/new', label: 'Comics', icon: BookMarked },
    { to: '/config', label: 'Stories', icon: Film },
    { to: '/vault', label: 'Cast', icon: BookOpen },
    { to: '/profile', label: 'Settings', icon: Sliders },
  ];

  return (
    <header className="cinema-nav">
      <div className="cinema-nav-inner">
        <Link to="/" className="cinema-brand">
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
                aria-label={link.label}
              >
                <Icon size={15} />
                <span className="nav-text">{link.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-underline"
                    className="cinema-nav-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <Link to="/comic/new" className="btn-amber cinema-nav-cta">
          New Comic
        </Link>
      </div>
    </header>
  );
}
