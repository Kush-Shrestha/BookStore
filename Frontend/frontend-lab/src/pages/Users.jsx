import { useState, useEffect } from 'react';
import UserCard from '../components/UserCard.jsx';
import AddUserForm from '../components/AddUserForm.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useUsers } from '../hooks/useUsers.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useUiStore } from '../store/ui.js';

export default function Users() {
  const { data: users, isPending, isError, error, refetch, isFetching } = useUsers();
  const [search, setSearch] = useLocalStorage('users-search', '');
  const [width, setWidth] = useState(window.innerWidth);

  // Selector: the component re-renders only when `view` changes, not on every store update.
  const view = useUiStore((s) => s.view);
  const setView = useUiStore((s) => s.setView);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (isPending) return <p role="status" className="text-muted">Loading users…</p>;

  if (isError) {
    return (
      <p role="alert" className="flex items-center gap-3 text-red-600">
        Failed to load users: {error.message}
        <Button variant="ghost" onClick={() => refetch()}>Retry</Button>
      </p>
    );
  }

  const needle = search.trim().toLowerCase();
  const shown = users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(needle));

  const listClass =
    view === 'grid'
      ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
      : 'flex flex-col gap-2';

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold">Users</h1>
      <AddUserForm />
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email"
          aria-label="Search users"
          className="w-full rounded-card border border-line bg-surface px-3 py-2 text-fg placeholder:text-muted sm:max-w-sm"
        />
        <Button variant="ghost" onClick={() => setView(view === 'grid' ? 'list' : 'grid')}>
          Show as {view === 'grid' ? 'list' : 'grid'}
        </Button>
      </div>
      <p className="text-sm text-muted">
        Showing {shown.length} of {users.length} {isFetching && '| refreshing…'} | viewport: {width}px
      </p>
      <ul className={listClass}>
        {shown.map((user) => (
          <li key={user.id}>
            <UserCard user={{ ...user, role: 'Member', city: user.address.city }} />
          </li>
        ))}
      </ul>
    </section>
  );
}