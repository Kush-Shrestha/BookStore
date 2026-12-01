import { useEffect, useState } from 'react';
import UserCard from '../components/UserCard.jsx';
import { USERS } from '../data/users.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

export default function Users() {
  const [search, setSearch] = useLocalStorage('users-search', '');
  const [width, setWidth] = useState(window.innerWidth);

  // Effect with cleanup: listen for window resizes while this page is on screen.
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const needle = search.trim().toLowerCase();
  const shown = USERS.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(needle));

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold">Users</h1>
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email"
        aria-label="Search users"
        className="w-full rounded-card border border-line bg-surface px-3 py-2 text-fg placeholder:text-muted focus-visible:outline-2 focus-visible:outline-primary sm:max-w-sm"
      />
      <p className="text-sm text-muted">
        Showing {shown.length} of {USERS.length} | viewport width: {width}px
      </p>
      {shown.length === 0 ? (
        <p>No users match your search.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((user) => (
            <li key={user.id}>
              <UserCard user={user} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}