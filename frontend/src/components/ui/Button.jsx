import { forwardRef } from 'react';
import { FiLoader } from 'react-icons/fi';
import { motion } from 'framer-motion';

const VARIANTS = {
  primary: 'btn btn-primary',
  secondary: 'btn btn-secondary',
  ghost: 'btn btn-ghost',
  danger: 'btn btn-danger',
  outline: 'btn btn-outline',
};

const SIZES = {
  xs: 'px-2.5 py-1 text-xs gap-1.5',
  sm: 'px-3 py-1.5 text-sm gap-2',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-5 py-3 text-base gap-2.5',
};

const Button = forwardRef(
  ({ variant = 'primary', size = 'md', loading = false, disabled, icon, className = '', children, ...props }, ref) => {
    const Icon = loading ? FiLoader : icon;
    return (
      <motion.button
        ref={ref}
        whileTap={disabled || loading ? undefined : { scale: 0.97 }}
        className={`inline-flex items-center justify-center font-medium rounded-xl transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
        disabled={disabled || loading}
        {...props}
      >
        {Icon && <Icon className={loading ? 'animate-spin text-lg' : 'text-lg'} />}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
