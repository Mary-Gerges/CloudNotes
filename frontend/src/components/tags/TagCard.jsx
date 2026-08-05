import { Link } from 'react-router-dom';
import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { FiTag, FiFileText, FiMoreVertical } from 'react-icons/fi';
import Dropdown, { DropdownItem } from '../ui/Dropdown';

const TagCard = forwardRef(({ tag, onAction }, ref) => {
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
            width="w-36"
            trigger={
              <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60" aria-label="Tag actions">
                <FiMoreVertical />
              </button>
            }
          >
            <DropdownItem onClick={() => onAction('edit', tag)}>Rename</DropdownItem>
            <DropdownItem danger onClick={() => onAction('delete', tag)}>Delete</DropdownItem>
          </Dropdown>
        </div>

        <Link to={`/tags/${tag.id}`} className="flex-1">
          <span
            className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
            style={{ backgroundColor: `${tag.color}1a`, color: tag.color }}
          >
            <FiTag className="text-2xl" />
          </span>
          <h3 className="font-semibold text-slate-900 dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-400">
            {tag.name}
          </h3>
        </Link>

        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2">
          <FiFileText /> {tag.notes_count || 0} note{(tag.notes_count || 0) === 1 ? '' : 's'}
        </div>
      </div>
    </motion.div>
  );
});

export default TagCard;
