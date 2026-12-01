import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createUser } from '../api/users.js';

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: (created) => {
      // JSONPlaceholder does not persist writes, so we patch the cache by hand.
      // With a real API (Unit 2) use invalidateQueries instead, see the notes below.
      queryClient.setQueryData(['users'], (old = []) => [...old, created]);
      // queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}