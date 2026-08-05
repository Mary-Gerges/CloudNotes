import {
  FiActivity,
  FiArchive,
  FiCopy,
  FiEdit3,
  FiFilePlus,
  FiFolder,
  FiInbox,
  FiLogIn,
  FiMapPin,
  FiRotateCcw,
  FiShare2,
  FiShield,
  FiStar,
  FiTag,
  FiTrash2,
  FiUser,
} from 'react-icons/fi';
import EmptyState from '../../ui/EmptyState';
import { ACTIVITY_LABELS } from '../../../utils/constants';
import { timeAgo } from '../../../utils/helpers';

const ACTION_ICONS = {
  'note.created': { icon: FiFilePlus, color: '#10b981' },
  'note.updated': { icon: FiEdit3, color: '#6366f1' },
  'note.deleted': { icon: FiTrash2, color: '#ef4444' },
  'note.restored': { icon: FiRotateCcw, color: '#0ea5e9' },
  'note.archived': { icon: FiArchive, color: '#8b5cf6' },
  'note.unarchived': { icon: FiInbox, color: '#8b5cf6' },
  'note.pin_toggled': { icon: FiMapPin, color: '#f59e0b' },
  'note.favorited': { icon: FiStar, color: '#f59e0b' },
  'note.unfavorited': { icon: FiStar, color: '#94a3b8' },
  'note.duplicated': { icon: FiCopy, color: '#14b8a6' },
  'note.shared': { icon: FiShare2, color: '#10b981' },
  'note.moved': { icon: FiFolder, color: '#6366f1' },
  'folder.': { icon: FiFolder, color: '#0ea5e9' },
  'tag.': { icon: FiTag, color: '#8b5cf6' },
  'share.': { icon: FiShare2, color: '#14b8a6' },
  'auth.': { icon: FiLogIn, color: '#94a3b8' },
  'profile.': { icon: FiUser, color: '#94a3b8' },
  'admin.': { icon: FiShield, color: '#ef4444' },
};

const metaFor = (action = '') => {
  if (ACTION_ICONS[action]) return ACTION_ICONS[action];
  const prefix = Object.keys(ACTION_ICONS).find((k) => k.endsWith('.') && action.startsWith(k));
  return ACTION_ICONS[prefix] || { icon: FiActivity, color: '#94a3b8' };
};

export default function ActivityWidget({ data }) {
  const items = data?.recent_activity || [];

  if (items.length === 0) {
    return (
      <EmptyState
        title="No activity yet"
        message="Your recent activity will show up here as you work."
        className="py-10"
      />
    );
  }

  return (
    <div className="space-y-1">
      {items.slice(0, 7).map((a) => {
        const { icon: Icon, color } = metaFor(a.action);
        return (
          <div key={a.id} className="flex items-center gap-3 py-1.5">
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${color}1a`, color }}
            >
              <Icon className="text-sm" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-sm text-slate-700 dark:text-slate-200 truncate">
                {ACTIVITY_LABELS[a.action] || a.action}
              </span>
              <span className="block text-xs text-slate-400">{timeAgo(a.created_at)}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
