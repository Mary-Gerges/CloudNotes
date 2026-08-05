export default function Badge({ color = '#6366f1', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${className}`}
      style={{ backgroundColor: `${color}18`, color }}
    >
      {children}
    </span>
  );
}
