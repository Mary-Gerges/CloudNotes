import { getInitials } from '../../utils/helpers';
import { assetUrl } from '../../utils/helpers';

const TONES = [
  'bg-indigo-500',
  'bg-violet-500',
  'bg-rose-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-cyan-500',
  'bg-blue-500',
  'bg-pink-500',
];

const hashName = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return hash;
};

export default function Avatar({ name = '', src, size = 36, className = '' }) {
  const tone = TONES[hashName(name) % TONES.length];

  if (src) {
    return (
      <img
        src={assetUrl(src)}
        alt={name}
        className={`rounded-full object-cover ring-2 ring-white dark:ring-slate-800 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full text-white font-semibold select-none ring-2 ring-white dark:ring-slate-800 ${tone} ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {getInitials(name)}
    </span>
  );
}
