type Searchable = {
  username: string;
  displayName: string;
};

const matchesSearch = <T extends Searchable>(
  item: T,
  query: string,
): boolean => {
  if (!query) return true;

  const q = query.toLowerCase();

  return (
    item.displayName.toLowerCase().includes(q) ||
    item.username.toLowerCase().includes(q)
  );
};

export { matchesSearch };
