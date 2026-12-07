import { useState } from 'react';
import { useApiData } from '../hooks/useApiData';
import { categoryApi } from '../api/categoryApi';
import CategoryForm from '../components/CategoryForm';
import ConfirmDialog from '../components/ConfirmDialog';
import { PageHeader, StatGrid, StatCard, ActionButton, Card } from '../components/AdminUI';

function CategoriesPage() {
  const { data: categories, loading, error, refetch } = useApiData(categoryApi.getAll);
  const [formMode, setFormMode] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);

  const openCreateForm = () => setFormMode({ editing: null });
  const openEditForm = (cat) => setFormMode({ editing: cat });
  const closeForm = () => setFormMode(null);

  const handleDelete = async () => {
    if (!deletingCategory) return;
    try {
      await categoryApi.softDelete(deletingCategory.id);
      setDeletingCategory(null);
      refetch();
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete category');
    }
  };

  if (loading) {
    return <div className="p-4 text-ink-500 sm:p-6 lg:p-8">Loading categories...</div>;
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="card p-6 max-w-md border-red-200 bg-red-50">
          <h2 className="text-red-700 text-lg font-bold mb-2">Something went wrong</h2>
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  const list = categories || [];
  const activeCount = list.filter((c) => c.active).length;
  const prices = list.map((c) => Number(c.pricePerKg)).filter((n) => !isNaN(n));
  const avgPrice = prices.length
    ? (prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(0)
    : 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <PageHeader
        icon="📦"
        title="Waste Categories"
        subtitle="Manage category pricing and status across the platform"
        tone="green"
        action={<ActionButton onClick={openCreateForm} tone="green">+ Add Category</ActionButton>}
      />

      <StatGrid columns={4}>
        <StatCard icon="📦" label="Total Categories" value={list.length} tone="green" />
        <StatCard icon="✅" label="Active" value={activeCount} tone="teal" />
        <StatCard icon="🚫" label="Inactive" value={list.length - activeCount} tone="rose" />
        <StatCard icon="💰" label="Avg Price / kg" value={`₹${avgPrice}`} tone="amber" />
      </StatGrid>

      <Card>
        <table className="w-full">
          <thead>
            <tr className="bg-surface-soft border-b border-surface-border text-left">
              <th className="hidden px-6 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider md:table-cell">ID</th>
              <th className="px-6 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider">Name</th>
              <th className="hidden px-6 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider lg:table-cell">Description</th>
              <th className="px-6 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider">Price / kg</th>
              <th className="px-6 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {list.map((cat) => (
              <tr key={cat.id} className="hover:bg-surface-soft transition-colors">
                <td className="hidden px-6 py-4 text-sm text-ink-400 md:table-cell">#{cat.id}</td>
                <td className="px-6 py-4 text-sm font-semibold text-ink-900">{cat.name}</td>
                <td className="hidden max-w-md truncate px-6 py-4 text-sm text-ink-500 lg:table-cell">{cat.description}</td>
                <td className="px-6 py-4 text-sm font-bold text-brand-700">
                  ₹{cat.pricePerKg}
                </td>
                <td className="px-6 py-4">
                  <ActiveBadge active={cat.active} />
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <IconButton onClick={() => openEditForm(cat)} title="Edit">
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => setDeletingCategory(cat)} title="Deactivate" danger>
                      <TrashIcon />
                    </IconButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {formMode && (
        <CategoryForm editing={formMode.editing} onClose={closeForm} onSuccess={refetch} />
      )}
      {deletingCategory && (
        <ConfirmDialog
          title="Deactivate Category?"
          message={`This will soft-delete "${deletingCategory.name}". It won't appear to citizens, but historical bookings will still reference it.`}
          confirmLabel="Deactivate"
          onConfirm={handleDelete}
          onCancel={() => setDeletingCategory(null)}
          danger
        />
      )}
    </div>
  );
}

function ActiveBadge({ active }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${
        active ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-ink-600'
      }`}
    >
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

function IconButton({ onClick, children, title, danger }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-2 rounded-lg transition-colors ${
        danger
          ? 'text-ink-400 hover:text-red-600 hover:bg-red-50'
          : 'text-ink-400 hover:text-green-700 hover:bg-green-50'
      }`}
    >
      {children}
    </button>
  );
}

function EditIcon() { return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>; }
function TrashIcon() { return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>; }

export default CategoriesPage;
