import { useEffect, useState } from 'react';
import { Users, FileText, Receipt, FolderKanban, Wallet } from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import StatCard from '../components/StatCard';
import { dashboardService } from '../services/dashboardService';
import { formatCurrency } from '../utils/formatters';
import { STATUT_LABELS } from '../utils/formatters';

const PIE_COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#3b82f6'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);

  useEffect(() => {
    dashboardService.getStats().then(({ data }) => setStats(data.data));
    dashboardService.getCharts().then(({ data }) => setCharts(data.data));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Tableau de bord</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Vue d'ensemble de l'activité commerciale</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard icon={Users} label="Clients" value={stats?.nombreClients ?? '—'} accent="primary" />
        <StatCard icon={FileText} label="Devis" value={stats?.nombreDevis ?? '—'} accent="blue" />
        <StatCard icon={Receipt} label="Factures" value={stats?.nombreFactures ?? '—'} accent="amber" />
        <StatCard icon={FolderKanban} label="Projets" value={stats?.nombreProjets ?? '—'} accent="purple" />
        <StatCard
          icon={Wallet}
          label="Chiffre d'affaires"
          value={stats ? formatCurrency(stats.chiffreAffaires) : '—'}
          accent="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="font-medium mb-4">Évolution mensuelle des devis</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={charts?.evolutionDevis || []}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="mois" fontSize={12} />
              <YAxis fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} name="Devis" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="font-medium mb-4">Évolution mensuelle des factures</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={charts?.evolutionFactures || []}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="mois" fontSize={12} />
              <YAxis fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="total" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Factures" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="font-medium mb-4">Devis acceptés / refusés</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={(charts?.devisParStatut || []).map((d) => ({
                  name: STATUT_LABELS[d.statut] || d.statut,
                  value: d.total,
                }))}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
                label
              >
                {(charts?.devisParStatut || []).map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="font-medium mb-4">Projets par statut</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={(charts?.projetsParStatut || []).map((d) => ({
                  name: STATUT_LABELS[d.statut] || d.statut,
                  value: d.total,
                }))}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
                label
              >
                {(charts?.projetsParStatut || []).map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
