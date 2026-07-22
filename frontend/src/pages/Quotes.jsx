import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Download, FileCheck2 } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Badge from '../components/Badge';
import ItemsEditor, { newItem } from '../components/ItemsEditor';
import { quoteService } from '../services/quoteService';
import { invoiceService } from '../services/invoiceService';
import { clientService } from '../services/clientService';
import { formatDate, formatCurrency } from '../utils/formatters';

const emptyForm = () => ({
  client_id: '',
  date_creation: new Date().toISOString().slice(0, 10),
  date_expiration: '',
  statut: 'brouillon',
  taux_tva: 20,
  items: [newItem()],
});

export default function Quotes() {
  const [quotes, setQuotes] = useState([]);
  const [clients, setClients] = useState([]);
  const [statutFilter, setStatutFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    const { data } = await quoteService.getAll({ statut: statutFilter || undefined });
    setQuotes(data.data);
  };

  useEffect(() => {
    clientService.getAll({ limit: 200 }).then(({ data }) => setClients(data.data));
  }, []);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statutFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = async (q) => {
    const { data } = await quoteService.getOne(q.id);
    setEditing(data.data);
    setForm({
      client_id: data.data.client_id,
      date_creation: data.data.date_creation?.slice(0, 10),
      date_expiration: data.data.date_expiration?.slice(0, 10) || '',
      statut: data.data.statut,
      taux_tva: data.data.taux_tva,
      items: data.data.items.map((it) => ({ ...it })),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) {
      await quoteService.update(editing.id, form);
    } else {
      await quoteService.create(form);
    }
    setModalOpen(false);
    load();
  };

  const handleDelete = async () => {
    await quoteService.remove(deleteTarget.id);
    setDeleteTarget(null);
    load();
  };

  const changeStatut = async (q, statut) => {
    await quoteService.updateStatut(q.id, statut);
    load();
  };

  const convertToInvoice = async (q) => {
    await invoiceService.createFromQuote(q.id, {});
    alert('Facture créée avec succès à partir du devis.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Devis</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Créez et suivez les devis clients</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> Nouveau devis
        </button>
      </div>

      <select
        value={statutFilter}
        onChange={(e) => setStatutFilter(e.target.value)}
        className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm"
      >
        <option value="">Tous les statuts</option>
        <option value="brouillon">Brouillon</option>
        <option value="envoye">Envoyé</option>
        <option value="accepte">Accepté</option>
        <option value="refuse">Refusé</option>
      </select>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400">
            <tr>
              <th className="text-left px-4 py-3 font-medium">N°</th>
              <th className="text-left px-4 py-3 font-medium">Client</th>
              <th className="text-left px-4 py-3 font-medium">Date</th>
              <th className="text-left px-4 py-3 font-medium">Expiration</th>
              <th className="text-left px-4 py-3 font-medium">Total TTC</th>
              <th className="text-left px-4 py-3 font-medium">Statut</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((q) => (
              <tr key={q.id} className="border-t border-gray-100 dark:border-gray-800">
                <td className="px-4 py-3 font-medium">{q.numero}</td>
                <td className="px-4 py-3">{q.client_nom}</td>
                <td className="px-4 py-3">{formatDate(q.date_creation)}</td>
                <td className="px-4 py-3">{formatDate(q.date_expiration)}</td>
                <td className="px-4 py-3">{formatCurrency(q.total_ttc)}</td>
                <td className="px-4 py-3">
                  <select
                    value={q.statut}
                    onChange={(e) => changeStatut(q, e.target.value)}
                    className="text-xs bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1"
                  >
                    <option value="brouillon">Brouillon</option>
                    <option value="envoye">Envoyé</option>
                    <option value="accepte">Accepté</option>
                    <option value="refuse">Refusé</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    {q.statut === 'accepte' && (
                      <button
                        onClick={() => convertToInvoice(q)}
                        title="Convertir en facture"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
                      >
                        <FileCheck2 size={15} />
                      </button>
                    )}
                    <a
                      href={quoteService.pdfUrl(q.id)}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20"
                      title="Télécharger le PDF"
                    >
                      <Download size={15} />
                    </a>
                    <button onClick={() => openEdit(q)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => setDeleteTarget(q)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {quotes.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-10 text-gray-400">
                  Aucun devis trouvé
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Modifier le devis ${editing.numero}` : 'Nouveau devis'} size="xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Client *</label>
              <select
                required
                value={form.client_id}
                onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent text-sm"
              >
                <option value="">Sélectionner un client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.entreprise}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Date de création *</label>
              <input
                type="date"
                required
                value={form.date_creation}
                onChange={(e) => setForm({ ...form, date_creation: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Date d'expiration</label>
              <input
                type="date"
                value={form.date_expiration}
                onChange={(e) => setForm({ ...form, date_expiration: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent text-sm"
              />
            </div>
          </div>

          <ItemsEditor
            items={form.items}
            onChange={(items) => setForm({ ...form, items })}
            tauxTva={form.taux_tva}
            onTauxTvaChange={(v) => setForm({ ...form, taux_tva: v })}
          />

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-300 dark:border-gray-700">
              Annuler
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg text-sm font-medium bg-primary-600 text-white hover:bg-primary-700">
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Supprimer le devis"
        message={`Voulez-vous vraiment supprimer le devis "${deleteTarget?.numero}" ?`}
      />
    </div>
  );
}
