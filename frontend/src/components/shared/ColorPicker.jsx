import { motion } from 'framer-motion';
import { FiCheck } from 'react-icons/fi';

const COLORS = [
  { hex: '#ffffff', label: 'Default' },
  { hex: '#f8fafc', label: 'Slate' },
  { hex: '#f1f5f9', label: 'Slate dark' },
  { hex: '#fee2e2', label: 'Red' },
  { hex: '#fef2f2', label: 'Rose' },
  { hex: '#ffedd5', label: 'Orange' },
  { hex: '#fffbeb', label: 'Amber' },
  { hex: '#fef9c3', label: 'Yellow' },
  { hex: '#ecfccb', label: 'Lime' },
  { hex: '#ecfdf5', label: 'Green' },
  { hex: '#ccfbf1', label: 'Teal' },
  { hex: '#cffafe', label: 'Cyan' },
  { hex: '#eff6ff', label: 'Blue' },
  { hex: '#e0f2fe', label: 'Sky' },
  { hex: '#eef2ff', label: 'Indigo' },
  { hex: '#f5f3ff', label: 'Violet' },
  { hex: '#ede9fe', label: 'Purple' },
  { hex: '#fae8ff', label: 'Fuchsia' },
  { hex: '#fce7f3', label: 'Pink' },
  { hex: '#fdf2f8', label: 'Pink light' },
  { hex: '#f0fdfa', label: 'Mint' },
  { hex: '#f0fdf4', label: 'Spring' },
  { hex: '#f7fee7', label: 'Lemon' },
  { hex: '#fefce8', label: 'Cream' },
  { hex: '#fef2f2', label: 'Blush' },
  { hex: '#f8fafc', label: 'Fog' },
];

const normalize = (value = '') => (value || '#ffffff').toLowerCase();

export default function ColorPicker({ value = '#ffffff', onChange }) {
  const current = normalize(value);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {COLORS.map((c, idx) => {
        const selected = current === c.hex;
        return (
          <motion.button
            key={`${c.hex}-${idx}`}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            type="button"
            title={c.label}
            onClick={() => onChange(c.hex)}
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
              selected
                ? 'border-brand-500 ring-2 ring-brand-500/30'
                : 'border-slate-200 dark:border-slate-600'
            }`}
            style={{ backgroundColor: c.hex }}
          >
            {selected && <FiCheck className="text-[10px] text-slate-500" />}
          </motion.button>
        );
      })}

      <label
        title="Custom color"
        className="relative w-6 h-6 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-600 cursor-pointer overflow-hidden flex items-center justify-center hover:border-brand-500 transition-colors"
      >
        <input
          type="color"
          value={current}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />
        <span className="text-[10px] text-slate-400">+</span>
      </label>
    </div>
  );
}
