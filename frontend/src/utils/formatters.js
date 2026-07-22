export function formatCurrency(value) {
  const number = Number(value || 0);
  return new Intl.NumberFormat('fr-FR', { style: 'decimal', minimumFractionDigits: 2 }).format(number) + ' MAD';
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
}

export const STATUT_LABELS = {
  // Devis
  brouillon: 'Brouillon',
  envoye: 'Envoyé',
  accepte: 'Accepté',
  refuse: 'Refusé',
  // Factures
  en_attente: 'En attente',
  emise: 'Émise',
  en_retard: 'En retard',
  annulee: 'Annulée',
  // Projets
  en_cours: 'En cours',
  termine: 'Terminé',
  suspendu: 'Suspendu',
};

export const STATUT_COLORS = {
  brouillon: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  envoye: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  accepte: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  refuse: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  en_attente: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  emise: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  en_retard: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  annulee: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  en_cours: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  termine: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  suspendu: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
};
