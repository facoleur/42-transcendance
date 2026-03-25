# Hook Placement Strategy for Data Fetching and Mutations

## Overview

This project uses **TanStack Query** (`useQuery` / `useMutation`) for all data fetching and mutations.
Hooks live in `src/hooks/` organized by domain (e.g. `hooks/servers/`, `hooks/friends/`).

---

## Query hooks (GET)

Use `useQuery`. Call the hook in the component that directly renders the data.

```ts
// hooks/servers/use-servers.ts
function useServers(): UseQueryResult<BaseServer[]> {
  return useQuery({
    queryKey: queryKeys.servers.all(),
    queryFn: () => serverQueries.list(),
  });
}
```

---

## Mutation hooks (POST / PUT / DELETE)

Use `useMutation`. Invalidate the relevant query key on success to keep the cache fresh.

```ts
// hooks/friends/use-add-friend.ts
function useAddFriend() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (username: string) => friendQueries.sendRequest(username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.friends.pending() });
    },
  });
}
```

---

## Where to call the hook: the rule

> **Call the mutation hook inside the component that owns the interaction, not in a parent.**

A dialog is the interaction owner when it:

- holds the form state
- triggers the submit action
- displays loading / success / error feedback

Lifting the hook to a parent would cause unnecessary prop-drilling (`mutate`, `isPending`, `isSuccess`, `isError`) through components that don't need them.

### Existing example: `AddFriendDialog`

`AddFriendDialog` calls `useAddFriend()` directly inside itself.
The parent that renders it (`MeSidebar`, etc.) knows nothing about the mutation.

```tsx
// components/add-friend-dialog.tsx
export const AddFriendDialog = ({ trigger }: AddFriendDialogProps) => {
  const {
    mutate: addFriend,
    isPending,
    isSuccess,
    isError,
    error,
  } = useAddFriend();

  return (
    <Dialog>
      ...
      <Button onClick={() => addFriend(friendId)} disabled={isPending}>
        Add Friend
      </Button>
    </Dialog>
  );
};
```

---

## Applying this to `CreateServerDialog`

`useCreateServer` should be called **inside `CreateServerDialog`**, following the same pattern.

### The hook

```ts
// hooks/servers/use-create-server.ts
"use client";

import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function useCreateServer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { name: string; icon?: File }) =>
      serverQueries.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.servers.all() });
    },
  });
}

export default useCreateServer;
```

### The dialog

```tsx
// components/create-server-dialog.tsx
export const CreateServerDialog = ({
  children,
}: {
  children?: React.ReactNode;
}) => {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState<File | undefined>();
  const { mutate: createServer, isPending } = useCreateServer();

  return (
    <Dialog>
      <DialogTrigger>{children ?? <IconPlus />}</DialogTrigger>
      <DialogContent>
        ...
        <Button
          onClick={() => createServer({ name, icon })}
          disabled={isPending}
        >
          Create Server
        </Button>
      </DialogContent>
    </Dialog>
  );
};
```

`ServerRail` (the parent) stays unchanged — it renders `<CreateServerDialog>` and knows nothing about the mutation.

---

## When to lift a hook higher

Only lift if **the parent needs to react to the result**, e.g. navigating to the newly created server.
In that case, handle it inside the dialog using `useRouter` in `onSuccess` — still no need to lift to the parent.

```ts
const router = useRouter();

useMutation({
  mutationFn: (data) => serverQueries.create(data),
  onSuccess: (newServer) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.servers.all() });
    router.push(`/channels/${newServer.id}`);
  },
});
```

---

## Summary

| Scenario                                 | Where to call the hook                                    |
| ---------------------------------------- | --------------------------------------------------------- |
| Displaying a list (query)                | Component that renders the list                           |
| Dialog with a form (mutation)            | Inside the dialog                                         |
| Multiple components need the same query  | Each calls the hook — TanStack deduplicates automatically |
| Parent needs to react to mutation result | Handle in `onSuccess` with `useRouter` or a callback prop |
