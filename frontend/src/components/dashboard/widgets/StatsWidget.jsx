import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArchive, FiFileText, FiFolder, FiStar } from 'react-icons/fi';

export default function StatsWidget({ data }) {
  const stats = data?.stats || {};
  const cards = [
    { label: 'Total notes', value: stats.total_notes, icon: FiFileText, to: '/notes', tone: 'text-brand-500 bg-brand-50 dark:bg-brand-500/10' },
    { label: 'Favorites', value: stats.favorite_notes, icon: FiStar, to: '/favorites', tone: 'text-amber-500 bg-amber-50 dark:bg-amber-500/10' },
    { label: 'Folders', value: stats.folders, icon: FiFolder, to: '/folders', tone: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Archived', value: stats.archived_notes, icon: FiArchive, to: '/archive', tone: 'text-violet-500 bg-violet-50 dark:bg-violet-500/10' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <Link
            to={card.to}
            className="card p-4 sm:p-5 flex items-center gap-3 hover:shadow-lift hover:-translate-y-0.5 transition-all duration-200 group"
          >
            <span className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${card.tone}`}>
              <card.icon />
            </span>
            <span>
              <span className="block text-2xl font-bold text-slate-900 dark:text-white leading-none group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                {card.value}
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">{card.label}</span>
            </span>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
