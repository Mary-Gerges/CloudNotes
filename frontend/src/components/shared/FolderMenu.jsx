import { FiFolder } from 'react-icons/fi';
import Dropdown, { DropdownItem } from '../ui/Dropdown';
import { useFolders } from '../../../hooks/useFolders';

export default function FolderMenu({ onSelect }) {
  const { folders } = useFolders();

  return (
    <Dropdown
      width="w-52"
      trigger={
        <button className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
          <FiFolder /> Move…
        </button>
      }
    >
      <div className="px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        Folders
      </div>
      <DropdownItem onClick={() => onSelect(null)}>No folder</DropdownItem>
      {folders.map((f) => (
        <DropdownItem key={f.id} onClick={() => onSelect(f.id)}>
          {f.name}
        </DropdownItem>
      ))}
    </Dropdown>
  );
}
