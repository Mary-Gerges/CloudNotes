export const NOTE_COLORS = [
  { id: 'default', hex: '#ffffff', label: 'Default' },
  { id: 'slate', hex: '#f1f5f9', label: 'Slate' },
  { id: 'blue', hex: '#eff6ff', label: 'Blue' },
  { id: 'indigo', hex: '#eef2ff', label: 'Indigo' },
  { id: 'violet', hex: '#f5f3ff', label: 'Violet' },
  { id: 'green', hex: '#ecfdf5', label: 'Green' },
  { id: 'amber', hex: '#fffbeb', label: 'Amber' },
  { id: 'rose', hex: '#fff1f2', label: 'Rose' },
  { id: 'red', hex: '#fef2f2', label: 'Red' },
  { id: 'teal', hex: '#f0fdfa', label: 'Teal' },
];

export const FOLDER_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f59e0b', '#10b981', '#14b8a6', '#0ea5e9',
];

export const TAG_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f59e0b', '#10b981', '#14b8a6', '#0ea5e9',
];

export const PRIORITIES = [
  { value: 'low', label: 'Low', className: 'text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-400' },
  { value: 'medium', label: 'Medium', className: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400' },
  { value: 'high', label: 'High', className: 'text-red-600 bg-red-50 dark:bg-red-500/10 dark:text-red-400' },
];

export const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' },
  { value: 'trash', label: 'Trash' },
];

export const SORT_OPTIONS = [
  { value: 'updated_desc', label: 'Recently updated' },
  { value: 'created_desc', label: 'Recently created' },
  { value: 'created_asc', label: 'Oldest first' },
  { value: 'title_asc', label: 'Title (A–Z)' },
  { value: 'title_desc', label: 'Title (Z–A)' },
  { value: 'priority_desc', label: 'Priority' },
];

export const ACTIVITY_LABELS = {
  'note.created': 'Created a note',
  'note.updated': 'Updated a note',
  'note.deleted': 'Deleted a note',
  'note.restored': 'Restored a note',
  'note.archived': 'Archived a note',
  'note.unarchived': 'Unarchived a note',
  'note.pin_toggled': 'Pinned a note',
  'note.favorited': 'Favorited a note',
  'note.unfavorited': 'Unfavorited a note',
  'note.duplicated': 'Duplicated a note',
  'note.moved': 'Moved a note',
  'note.shared': 'Shared a note',
  'note.image_uploaded': 'Uploaded an image',
  'folder.created': 'Created a folder',
  'folder.updated': 'Updated a folder',
  'folder.deleted': 'Deleted a folder',
  'tag.created': 'Created a tag',
  'tag.updated': 'Updated a tag',
  'tag.deleted': 'Deleted a tag',
  'share.permission_updated': 'Updated share permission',
  'share.revoked': 'Revoked share access',
  'auth.register': 'Registered an account',
  'auth.login': 'Logged in',
  'auth.logout': 'Logged out',
  'auth.password_reset': 'Reset password',
  'auth.password_reset_requested': 'Requested password reset',
  'profile.updated': 'Updated profile',
  'profile.password_changed': 'Changed password',
  'profile.avatar_updated': 'Updated avatar',
  'admin.user_updated': 'Updated a user (admin)',
  'admin.user_deleted': 'Deleted a user (admin)',
};
