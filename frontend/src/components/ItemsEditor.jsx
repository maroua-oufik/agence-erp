import { Plus, Trash2 } from 'lucide-react';

let counter = 0;
export function newItem() {
  counter += 1;
  return { _key: `new-${counter}`, description: '', quantite: 1, prix_unitaire: 0 };
}

export default function ItemsEditor({ items, onChange, tauxTva, onTauxTvaChange }) {
  const updateItem = (idx, field, value) => {
    const next = [...items];
    next[idx] = { ...next[idx], [field]: value };
    onChange(next);
  };

  const addItem = () => onChange([...items, newItem()]);
  const removeItem = (idx) => onChange(items.filter((_, i) => i !== idx));

  const sousTotal = items.reduce((sum, it) => sum + Number(it.quantite || 0) * Number(it.prix_unitaire || 0), 0);
  const montantTva = (sousTotal * Number(tauxTva || 0)) / 100;
  const totalTtc = sousTotal + montantTva;

  return (
    <div className="space-y-3">
      <div className="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Description</th>
              <th className="text-left px-3 py-2 font-medium w-20">Qté</th>
              <th className="text-left px-3 py-2 font-medium w-28">P.U. (MAD)</th>
              <th className="text-right px-3 py-2 font-medium w-28">Total</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={item.id || item._key} className="border-t border-gray-100 dark:border-gray-800">
                <td className="px-3 py-2">
                  <input
                    required
                    value={item.description}
                    onChange={(e) => updateItem(idx, 'description', e.target.value)}
                    placeholder="Ex: Développement site vitrine"
                    className="w-full bg-transparent border-0 focus:outline-none text-sm"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={item.quantite}
                    onChange={(e) => updateItem(idx, 'quantite', e.target.value)}
                    className="w-full bg-transparent border-0 focus:outline-none text-sm"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={item.prix_unitaire}
                    onChange={(e) => updateItem(idx, 'prix_unitaire', e.target.value)}
                    className="w-full bg-transparent border-0 focus:outline-none text-sm"
                  />
                </td>
                <td className="px-3 py-2 text-right font-medium">
                  {(Number(item.quantite || 0) * Number(item.prix_unitaire || 0)).toFixed(2)}
                </td>
                <td className="px-2 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="p-1 rounded text-gray-400 hover:text-red-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          type="button"
          onClick={addItem}
          className="w-full flex items-center justify-center gap-1.5 py-2 text-sm text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/10 border-t border-gray-100 dark:border-gray-800"
        >
          <Plus size={14} /> Ajouter une ligne
        </button>
      </div>

      <div className="flex justify-end">
        <div className="w-full sm:w-64 space-y-1.5 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-gray-500">Sous-total</span>
            <span>{sousTotal.toFixed(2)} MAD</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500 flex items-center gap-1.5">
              TVA
              <input
                type="number"
                min="0"
                step="0.01"
                value={tauxTva}
                onChange={(e) => onTauxTvaChange(e.target.value)}
                className="w-14 px-1 py-0.5 rounded border border-gray-300 dark:border-gray-700 bg-transparent text-xs"
              />
              %
            </span>
            <span>{montantTva.toFixed(2)} MAD</span>
          </div>
          <div className="flex justify-between items-center font-semibold text-base pt-1 border-t border-gray-200 dark:border-gray-800">
            <span>Total TTC</span>
            <span>{totalTtc.toFixed(2)} MAD</span>
          </div>
        </div>
      </div>
    </div>
  );
}
