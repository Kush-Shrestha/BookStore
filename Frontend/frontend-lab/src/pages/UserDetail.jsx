import { Link, useParams } from 'react-router-dom';
import { useUser } from '../hooks/useUsers.js';
import { Card } from '../components/ui/Card.jsx';

export default function UserDetail() {
  const { id } = useParams();
  const { data: user, isPending, isError, error } = useUser(id);

  if (isPending) return <p role="status" className="text-muted">Loading user…</p>;

  if (isError) {
    return (
      <p role="alert" className="text-red-600">
        Could not load user {id}: {error.message}
      </p>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold">{user.name}</h1>
      <Card className="flex flex-col gap-1">
        <p>Email: {user.email}</p>
        <p>City: {user.address.city}</p>
        <p>Company: {user.company.name}</p>
      </Card>
      <Link to="/users" className="text-primary hover:underline">Back to users</Link>
    </section>
  );
}