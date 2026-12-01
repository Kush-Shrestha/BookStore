import { useState } from 'react';
import { useCreateUser } from '../hooks/useCreateUser.js';
import { Button } from './ui/Button.jsx';

export default function AddUserForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const { mutate, isPending, isError, error, reset } = useCreateUser();

  function handleSubmit(event) {
    event.preventDefault();
    mutate(
      { name: name.trim(), email: email.trim() },
      { onSuccess: () => { setName(''); setEmail(''); } },
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      onChange={() => isError && reset()}
      className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4"
    >
      <h2 className="text-lg font-semibold">Add user</h2>
      <label className="flex flex-col gap-1 text-sm">
        Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="rounded-card border border-line bg-bg px-3 py-2 text-fg"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="rounded-card border border-line bg-bg px-3 py-2 text-fg"
        />
      </label>
      <Button type="submit" disabled={isPending} className="w-fit">
        {isPending ? 'Saving…' : 'Add user'}
      </Button>
      {isError && (
        <p role="alert" className="text-sm text-red-600">
          Could not save: {error.message}
        </p>
      )}
    </form>
  );
}