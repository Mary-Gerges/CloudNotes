import { forwardRef, useId } from 'react';

const Input = forwardRef(
  ({ label, error, hint, icon: Icon, className = '', required, id, ...props }, ref) => {
    const autoId = useId();
    const inputId = id || autoId;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            {label}
            {required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          )}
          <input
            ref={ref}
            id={inputId}
            className={`input w-full ${Icon ? 'pl-10' : ''} ${error ? '!border-red-400 focus:!ring-red-400/30' : ''} ${className}`}
            {...props}
          />
        </div>
        {hint && !error && (
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
        )}
        {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
