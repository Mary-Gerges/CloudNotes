import { Link } from 'react-router-dom';
import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { FiFolder, FiMoreVertical, FiFileText } from 'react-icons/fi';
import Dropdown, { DropdownItem } from '../ui/Dropdown';

const FolderCard = forwardRef(({ folder, onAction }, ref) => {
  const childCount = folder.children?.length || 0;

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.18 }}
    >
      <div className="card p-5 h-full flex flex-col relative hover:shadow-lift transition-shadow group">
        <div className="absolute top-4 right-3">
          <Dropdown
            width="w-40"
            trigger={
              <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60" aria-label="Folder actions">
                <FiMoreVertical />
              </button>
            }
          >
            <DropdownItem onClick={() => onAction('edit', folder)}>Rename</DropdownItem>
            <DropdownItem onClick={() => onAction('create-child', folder)}>New subfolder</DropdownItem>
            <DropdownItem danger onClick={() => onAction('delete', folder)}>Delete</DropdownItem>
          </Dropdown>
        </div>

        <Link to={`/folders/${folder.id}`} className="flex-1">
          <span
            className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
            style={{ backgroundColor: `${folder.color}1a`, color: folder.color }}
          >
            <FiFolder className="text-2xl" />
          </span>
          <h3 className="font-semibold text-slate-900 dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-400">
            {folder.name}
          </h3>
        </Link>

        <div className="flex items-center gap-3 text-xs text-slate-400 mt-2">
          <span className="inline-flex items-center gap-1">
            <FiFileText /> {folder.notes_count || 0} note{(folder.notes_count || 0) === 1 ? '' : 's'}
          </span>
          {childCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <FiFolder /> {childCount} subfolder{childCount === 1 ? '' : 's'}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
});

export default FolderCard;
