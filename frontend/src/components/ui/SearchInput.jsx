import { forwardRef } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';

const SearchInput = forwardRef(
  ({ value, onChange, placeholder = 'Search…', className = '', autoFocus }, ref) => {
    return (
      <div className={`relative ${className}`}>
        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          ref={ref}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className="input w-full pl-10 pr-9"
        />
        {value && (
          <button
            onClick={() => onChange({ target: { value: '' } })}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Clear search"
          >
            <FiX />
          </button>
        )}
      </div>
    );
  }
);

SearchInput.displayName = 'SearchInput';

export default SearchInput;
