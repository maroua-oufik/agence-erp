import { STATUT_LABELS, STATUT_COLORS } from '../utils/formatters';

export default function Badge({ statut }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
        STATUT_COLORS[statut] || 'bg-gray-100 text-gray-700'
      }`}
    >
      {STATUT_LABELS[statut] || statut}
    </span>
  );
}
