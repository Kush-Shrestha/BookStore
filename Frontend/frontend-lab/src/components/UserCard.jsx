import { Link } from 'react-router-dom';

export default function UserCard({ user }) {
  return (
    <div className="flex h-full flex-col gap-2 rounded-card border border-line bg-surface p-4 shadow-sm">
      <Link
        to={`/users/${user.id}`}
        className="text-lg font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
      >
        {user.name}
      </Link>
      <span className="text-sm text-muted">{user.email}</span>
      <span className="mt-auto w-fit rounded-full border border-line px-2 py-0.5 text-xs text-muted">
        {user.role}
      </span>
    </div>
  );
}