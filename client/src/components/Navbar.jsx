import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Plus, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import Avatar from './Avatar';

const MARKETING_LINKS = [
  { to: '/forum', label: 'Forum' },
  { to: '/forum?category=show-your-project', label: 'Projects' },
  { to: '/forum?category=career-jobs', label: 'Jobs' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!dropdownOpen) return undefined;
    const handleClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [dropdownOpen]);

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate('/');
  };

  const isActiveLink = (to) => {
    const [path, query] = to.split('?');
    if (location.pathname !== path) return false;
    if (!query) return !location.search || path !== '/forum' ? location.search === '' : true;
    return location.search === `?${query}`;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-majorelle-100/70 bg-paper/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {MARKETING_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                isActiveLink(link.to)
                  ? 'bg-majorelle-50 text-majorelle-700'
                  : 'text-slate-600 hover:bg-majorelle-50/70 hover:text-majorelle-700'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <Link to="/posts/new" className="btn-primary !px-3.5 !py-2">
                <Plus size={16} strokeWidth={2.5} />
                New post
              </Link>
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((open) => !open)}
                  className="flex items-center gap-1.5 rounded-full p-0.5 pr-1.5 transition hover:bg-majorelle-50"
                  aria-haspopup="menu"
                  aria-expanded={dropdownOpen}
                >
                  <Avatar user={user} size="sm" />
                  <ChevronDown size={15} className="text-slate-400" />
                </button>
                {dropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-majorelle-100 bg-white p-1.5 shadow-lift animate-pop-in"
                  >
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold text-majorelle-900">{user.username}</p>
                      <p className="truncate text-xs text-slate-400">{user.email}</p>
                    </div>
                    <div className="my-1 border-t border-majorelle-50" />
                    <Link
                      to={`/users/${user.id}`}
                      role="menuitem"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-majorelle-50 hover:text-majorelle-700"
                    >
                      <UserRound size={16} />
                      My profile
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-terracotta-700 transition hover:bg-terracotta-50"
                    >
                      <LogOut size={16} />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">
                Log in
              </Link>
              <Link to="/signup" className="btn-primary">
                Join the Casbah
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-grid h-10 w-10 place-items-center rounded-xl text-majorelle-800 transition hover:bg-majorelle-50 md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-majorelle-100 bg-white/95 px-4 pb-5 pt-3 shadow-card animate-fade-in md:hidden">
          <nav className="flex flex-col gap-1">
            {MARKETING_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-majorelle-50 hover:text-majorelle-700"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 border-t border-majorelle-50 pt-4">
            {user ? (
              <div className="flex flex-col gap-2.5">
                <Link to={`/users/${user.id}`} className="flex items-center gap-3 rounded-xl bg-majorelle-50/60 px-3 py-2.5">
                  <Avatar user={user} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-majorelle-900">{user.username}</p>
                    <p className="truncate text-xs text-slate-400">View profile</p>
                  </div>
                </Link>
                <Link to="/posts/new" className="btn-primary">
                  <Plus size={16} />
                  New post
                </Link>
                <button type="button" onClick={handleLogout} className="btn-secondary text-terracotta-700">
                  <LogOut size={16} />
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <Link to="/signup" className="btn-primary">
                  Join the Casbah
                </Link>
                <Link to="/login" className="btn-secondary">
                  Log in
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
