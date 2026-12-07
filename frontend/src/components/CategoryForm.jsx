import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { categorySchema } from '../pages/categorySchema';
import { categoryApi } from '../api/categoryApi';

function CategoryForm({ editing, onClose, onSuccess }) {
  const isEditMode = Boolean(editing);

  const {
    register, handleSubmit, reset, setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', description: '', pricePerKg: '' },
  });

  useEffect(() => {
    if (editing) {
      reset({
        name: editing.name,
        description: editing.description || '',
        pricePerKg: editing.pricePerKg,
      });
    } else {
      reset({ name: '', description: '', pricePerKg: '' });
    }
  }, [editing, reset]);

  const onSubmit = async (data) => {
    try {
      if (isEditMode) await categoryApi.update(editing.id, data);
      else await categoryApi.create(data);
      onSuccess();
      onClose();
    } catch (err) {
      const backendMsg = err.response?.data?.error;
      if (backendMsg?.includes('already exists')) {
        setError('name', { type: 'manual', message: backendMsg });
      } else {
        setError('root', { type: 'manual', message: backendMsg || 'Save failed' });
      }
    }
  };

  return (
    <div
      className="fixed inset-0 bg-ink-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-lift"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6">
          <h2 className="text-xl font-bold text-ink-900">
            {isEditMode ? 'Edit Category' : 'Add New Category'}
          </h2>
          <p className="text-xs text-ink-400 mt-1">
            {isEditMode ? `Modifying #${editing.id}` : 'Create a new waste category'}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Name" error={errors.name} required>
            <input type="text" {...register('name')} className="input-base" placeholder="e.g. Medical Waste" autoFocus />
          </FormField>

          <FormField label="Description" error={errors.description}>
            <textarea {...register('description')} className="input-base h-20 resize-none" placeholder="Hospital and clinical waste" />
          </FormField>

          <FormField label="Price per kg (₹)" error={errors.pricePerKg} required>
            <input type="number" step="0.01" {...register('pricePerKg')} className="input-base" placeholder="25.00" />
          </FormField>

          {errors.root && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              {errors.root.message}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-surface-border">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="btn-secondary disabled:opacity-50">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary disabled:opacity-50">
              {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Create Category')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormField({ label, error, required, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wider mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error.message}</p>}
    </div>
  );
}

export default CategoryForm;
