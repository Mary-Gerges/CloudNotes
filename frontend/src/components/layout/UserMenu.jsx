import { Link } from 'react-router-dom';
import { FiLogOut, FiUser, FiShield, FiChevronDown } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';
import Dropdown, { DropdownItem, DropdownDivider } from '../ui/Dropdown';

export default function UserMenu() {
  const { user, isAdmin, logout } = useAuth();

  return (
    <Dropdown
      width="w-56"
      trigger={
        <button className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <Avatar name={user?.name} src={user?.avatar} size={34} />
          <FiChevronDown className="text-slate-400 hidden sm:block" />
        </button>
      }
    >
      <div className="px-3.5 py-2.5 border-b border-slate-200/60 dark:border-slate-700/60">
        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user?.name}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
        <span className="inline-flex items-center mt-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
          {user?.role}
        </span>
      </div>
      <div className="pt-1">
        <Link to="/profile">
          <DropdownItem icon={FiUser}>My profile</DropdownItem>
        </Link>
        {isAdmin && (
          <Link to="/admin">
            <DropdownItem icon={FiShield}>Admin panel</DropdownItem>
          </Link>
        )}
        <DropdownDivider />
        <DropdownItem icon={FiLogOut} danger onClick={logout}>
          Sign out
        </DropdownItem>
      </div>
    </Dropdown>
  );
}
