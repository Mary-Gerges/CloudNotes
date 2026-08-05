import { useState, useCallback, useEffect } from 'react';
import {
  FiUsers,
  FiFileText,
  FiActivity,
  FiHardDrive,
  FiShield,
  FiUserX,
  FiFolder,
  FiTag,
  FiShare2,
  FiUserCheck,
  FiSearch,
} from 'react-icons/fi';
import PageHeader from '../../components/shared/PageHeader';
import Avatar from '../../components/ui/Avatar';
import SearchInput from '../../components/ui/SearchInput';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Badge from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { adminApi } from '../../api/resources';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../api/client';
import { bytesToSize, formatDate, timeAgo } from '../../utils/helpers';
import { ACTIVITY_LABELS } from '../../utils/constants';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import useDebouncedValue from '../../hooks/useDebouncedValue';

const TABS = [
  { id: 'overview', label: 'Overview', icon: FiActivity },
  { id: 'users', label: 'Users', icon: FiUsers },
  { id: 'storage', label: 'Storage', icon: FiHardDrive },
  { id: 'logs', label: 'Activity logs', icon: FiShield },
];

const PER_PAGE = 15;

export default function AdminPage() {
  useDocumentTitle('Admin');
  const toast = useToast();

  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  const [users, setUsers] = useState([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersPage, setUsersPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 450);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [storage, setStorage] = useState(null);
  const [loadingStorage, setLoadingStorage] = useState(false);

  const [logs, setLogs] = useState([]);
  const [logsTotal, setLogsTotal] = useState(0);
  const [logsPage, setLogsPage] = useState(1);
  const [actionFilter, setActionFilter] = useState('');
  const [loadingLogs, setLoadingLogs] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const { data } = await adminApi.stats();
      setStats(data.data);
    } catch (err) {
      toast.error(getErrorMessage(err), 'Could not load statistics');
    } finally {
      setLoadingStats(false);
    }
  }, [toast]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const { data } = await adminApi.users({ page: usersPage, per_page: PER_PAGE, search: debouncedSearch });
      setUsers(data.data);
      setUsersTotal(data.meta?.total || 0);
    } catch (err) {
      toast.error(getErrorMessage(err), 'Could not load users');
    } finally {
      setLoadingUsers(false);
    }
  }, [usersPage, debouncedSearch, toast]);

  useEffect(() => {
    if (tab === 'users') loadUsers();
  }, [tab, loadUsers]);

  const loadStorage = useCallback(async () => {
    setLoadingStorage(true);
    try {
      const { data } = await adminApi.storage();
      setStorage(data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoadingStorage(false);
    }
  }, [toast]);

  useEffect(() => {
    if (tab === 'storage') loadStorage();
  }, [tab, loadStorage]);

  const loadLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const { data } = await adminApi.logs({ page: logsPage, per_page: 25, action: actionFilter });
      setLogs(data.data);
      setLogsTotal(data.meta?.total || 0);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoadingLogs(false);
    }
  }, [logsPage, actionFilter, toast]);

  useEffect(() => {
    if (tab === 'logs') loadLogs();
  }, [tab, loadLogs]);

  useEffect(() => {
    setUsersPage(1);
  }, [debouncedSearch]);

  const handleUserUpdate = async (user, payload) => {
    try {
      await adminApi.updateUser(user.id, payload);
      toast.success('User updated');
      await loadUsers();
    } catch (err) {
      toast.error(getErrorMessage(err), 'Could not update user');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setBusy(true);
    try {
      await adminApi.deleteUser(confirmDelete.id);
      toast.success('User deleted');
      setConfirmDelete(null);
      await Promise.all([loadUsers(), loadStats()]);
    } catch (err) {
      toast.error(getErrorMessage(err), 'Could not delete user');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Admin panel" subtitle="Platform overview and management" />

      <div className="flex flex-wrap gap-1 mb-6 p-1 glass rounded-xl w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.id
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-soft'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <t.icon /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total users', value: stats?.users ?? '—', icon: FiUsers, tone: 'text-brand-500 bg-brand-50 dark:bg-brand-500/10' },
              { label: 'Active users', value: stats?.active_users ?? '—', icon: FiUserCheck, tone: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10' },
              { label: 'Total notes', value: stats?.notes ?? '—', icon: FiFileText, tone: 'text-amber-500 bg-amber-50 dark:bg-amber-500/10' },
              { label: 'Shares', value: stats?.shares ?? '—', icon: FiShare2, tone: 'text-violet-500 bg-violet-50 dark:bg-violet-500/10' },
              { label: 'Folders', value: stats?.folders ?? '—', icon: FiFolder, tone: 'text-blue-500 bg-blue-50 dark:bg-blue-500/10' },
              { label: 'Tags', value: stats?.tags ?? '—', icon: FiTag, tone: 'text-rose-500 bg-rose-50 dark:bg-rose-500/10' },
              { label: 'Activities', value: stats?.activities ?? '—', icon: FiActivity, tone: 'text-cyan-500 bg-cyan-50 dark:bg-cyan-500/10' },
              { label: 'New users (7d)', value: stats?.new_users_7d ?? '—', icon: FiUsers, tone: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10' },
            ].map((c, i) => (
              <div key={c.label} className="card p-4 sm:p-5">
                <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg mb-3 ${c.tone}`}>
                  <c.icon />
                </span>
                <p className="text-2xl font-bold text-slate-900 dark:text-white leading-none">{c.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{c.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Recent signups</h3>
              <div className="space-y-3">
                {stats?.recent_signups?.length === 0 && (
                  <p className="text-sm text-slate-400">No signups yet.</p>
                )}
                {stats?.recent_signups?.map((u) => (
                  <div key={u.id} className="flex items-center gap-3">
                    <Avatar name={u.name} src={u.avatar} size={34} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">{u.name}</p>
                      <p className="text-xs text-slate-400 truncate">{u.email}</p>
                    </div>
                    <span className="text-xs text-slate-400">{timeAgo(u.created_at)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-5">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Storage</h3>
              <div className="flex items-center gap-4">
                <span className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-500/10 text-brand-500 flex items-center justify-center">
                  <FiHardDrive className="text-2xl" />
                </span>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{bytesToSize(stats?.storage?.total_bytes || 0)}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    across {stats?.storage?.files || 0} file{stats?.storage?.files === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div>
          <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users…" className="max-w-sm mb-5" />
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-slate-400 border-b border-slate-200/60 dark:border-slate-700/60">
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Notes</th>
                    <th className="px-5 py-3 font-semibold">Storage</th>
                    <th className="px-5 py-3 font-semibold">Joined</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                  {loadingUsers ? (
                    <tr><td colSpan="7" className="px-5 py-8 text-center text-slate-400">Loading…</td></tr>
                  ) : users.length === 0 ? (
                    <tr><td colSpan="7" className="px-5 py-8"><EmptyState title="No users found" className="py-6" /></td></tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={u.name} src={u.avatar} size={34} />
                            <div className="min-w-0">
                              <p className="font-medium text-slate-800 dark:text-slate-100 truncate">{u.name}</p>
                              <p className="text-xs text-slate-400 truncate">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <Select
                            value={u.role}
                            onChange={(e) => handleUserUpdate(u, { role: e.target.value })}
                            className="w-28 !py-1.5 text-xs"
                          >
                            <option value="user">user</option>
                            <option value="admin">admin</option>
                          </Select>
                        </td>
                        <td className="px-5 py-3">
                          <button
                            onClick={() => handleUserUpdate(u, { is_active: u.is_active ? 0 : 1 })}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                              u.is_active
                                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400'
                                : 'bg-red-50 text-red-500 dark:bg-red-500/10'
                            }`}
                          >
                            {u.is_active ? 'Active' : 'Suspended'}
                          </button>
                        </td>
                        <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{u.notes_count || 0}</td>
                        <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{bytesToSize(u.storage_bytes || 0)}</td>
                        <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{formatDate(u.created_at)}</td>
                        <td className="px-5 py-3 text-right">
                          <Button variant="ghost" size="sm" danger onClick={() => setConfirmDelete(u)} icon={FiUserX}>
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 border-t border-slate-200/60 dark:border-slate-700/60">
              <Pagination page={usersPage} lastPage={Math.max(1, Math.ceil(usersTotal / PER_PAGE))} total={usersTotal} onChange={setUsersPage} />
            </div>
          </div>
        </div>
      )}

      {tab === 'storage' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card p-5 flex items-center gap-4">
              <span className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-500/10 text-brand-500 flex items-center justify-center"><FiHardDrive className="text-xl" /></span>
              <div>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{bytesToSize(storage?.total_bytes || 0)}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Total storage used</p>
              </div>
            </div>
            <div className="card p-5 flex items-center gap-4">
              <span className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-500/10 text-violet-500 flex items-center justify-center"><FiFileText className="text-xl" /></span>
              <div>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{storage?.files || 0}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Files stored</p>
              </div>
            </div>
            <div className="card p-5 flex items-center gap-4">
              <span className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 flex items-center justify-center"><FiUsers className="text-xl" /></span>
              <div>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{storage?.top_users?.length || 0}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Top storage users</p>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Top users by storage</h3>
            {loadingStorage ? (
              <p className="text-sm text-slate-400 py-8 text-center">Loading…</p>
            ) : storage?.top_users?.length === 0 ? (
              <EmptyState title="No data yet" className="py-8" />
            ) : (
              <div className="space-y-4">
                {storage?.top_users?.map((u) => {
                  const pct = Math.min(100, Math.round(((u.used_bytes || 0) / Math.max(1, (storage.total_bytes || 1))) * 100));
                  return (
                    <div key={u.id}>
                      <div className="flex items-center justify-between mb-1.5 text-sm">
                        <span className="flex items-center gap-2 min-w-0">
                          <Avatar name={u.name} src={u.avatar} size={26} />
                          <span className="truncate font-medium text-slate-700 dark:text-slate-200">{u.name}</span>
                          <Badge color="#6366f1">{u.notes_count || 0} notes</Badge>
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 shrink-0 ml-3">{bytesToSize(u.used_bytes || 0)}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.max(1, pct)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'logs' && (
        <div>
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <Select value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setLogsPage(1); }} className="max-w-xs">
              <option value="">All actions</option>
              {Object.entries(ACTIVITY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </Select>
          </div>
          <div className="card divide-y divide-slate-100 dark:divide-slate-700/60">
            {loadingLogs ? (
              <p className="text-sm text-slate-400 py-10 text-center">Loading…</p>
            ) : logs.length === 0 ? (
              <EmptyState title="No activity logged" className="py-10" />
            ) : (
              logs.map((l) => (
                <div key={l.id} className="px-5 py-3 flex items-center gap-3 text-sm">
                  <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0" />
                  <span className="flex-1 min-w-0 truncate text-slate-700 dark:text-slate-200">
                    {ACTIVITY_LABELS[l.action] || l.action}
                    <span className="text-slate-400"> · {l.user_name || `user #${l.user_id}`}</span>
                  </span>
                  <span className="text-xs text-slate-400 shrink-0">{timeAgo(l.created_at)}</span>
                </div>
              ))
            )}
          </div>
          <Pagination page={logsPage} lastPage={Math.max(1, Math.ceil(logsTotal / 25))} total={logsTotal} onChange={setLogsPage} />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        loading={busy}
        danger
        title="Delete user?"
        message={`User "${confirmDelete?.name}" and all their data will be permanently deleted.`}
        confirmText="Delete user"
      />
    </div>
  );
}
