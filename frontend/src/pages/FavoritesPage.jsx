import NotesBrowser from './NotesBrowser';

export default function FavoritesPage() {
  return (
    <NotesBrowser
      title="Favorites"
      subtitle="Notes you've starred"
      status="active"
      favoriteOnly
      emptyTitle="No favorites yet"
      emptyMessage="Tap the star on any note to pin it here."
    />
  );
}
