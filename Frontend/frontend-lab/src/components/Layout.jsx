import { NavLink, Outlet } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();

  return (
    <>
      <header className="border-b border-line bg-surface">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 p-4">
           <span className="mr-auto text-lg font-semibold">frontend-lab</span>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/users" className="text-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-primary">Users</NavLink>
          <NavLink to="/profile" className="text-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-primary">Profile</NavLink>
          {user ? (
            <button onClick={logout}>Logout ({user.name})</button>
          ) : (
            <NavLink to="/login">Login</NavLink>
          )}
          <button onClick={toggle} aria-label="Toggle theme" className="push-right">
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl p-4 md:p-8"><Outlet /></main>
    </>
  );
}
