import { useQuery } from '@tanstack/react-query';
import { fetchUsers, fetchUser } from '../api/users.js';

// Query key = the cache name. Same key anywhere in the app = same cached data.
export const useUsers = () => useQuery({ queryKey: ['users'], queryFn: fetchUsers });

// enabled: false until we actually have an id, so no request goes to "/users/undefined".
export const useUser = (id) =>
  useQuery({ queryKey: ['users', id], queryFn: () => fetchUser(id), enabled: !!id });