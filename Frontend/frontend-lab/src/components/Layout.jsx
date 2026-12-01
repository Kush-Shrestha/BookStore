import { NavLink, Outlet } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// NavLink passes { isActive }, so the active page can look different.
const linkClass = ({ isActive }) =>
  `rounded px-1 transition hover:text-fg focus-visible:outline-2 focus-visible:outline-primary ${
    isActive ? 'font-semibold text-primary' : 'text-muted'
  }`;

const buttonClass =
  'rounded-card border border-line px-3 py-1.5 text-fg transition hover:bg-bg focus-visible:outline-2 focus-visible:outline-primary';

export default function Layout() {
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();

  return (
    <>
      <header className="border-b border-line bg-surface">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 p-4">
          <span className="mr-auto text-lg font-semibold">frontend-lab</span>
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/users" className={linkClass}>
            Users
          </NavLink>
          <NavLink to="/profile" className={linkClass}>
            Profile
          </NavLink>
          {user ? (
            <button onClick={logout} className={buttonClass}>
              Logout ({user.name})
            </button>
          ) : (
            <NavLink to="/login" className={linkClass}>
              Login
            </NavLink>
          )}
          <button onClick={toggle} aria-label="Toggle theme" className={buttonClass}>
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl p-4 md:p-8">
        <Outlet />
      </main>
    </>
  );
}