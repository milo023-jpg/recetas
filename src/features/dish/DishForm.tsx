import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Plus, Trash2, Save } from 'lucide-react';
import type { Dish, DishCategory } from '../../types';
import { useMealPlannerStore } from '../../store/useMealPlannerStore';

const ingredientSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  quantity: z.string().optional(),
});

const dishSchema = z.object({
  name: z.string().min(1, 'El nombre del platillo es requerido'),
  ingredients: z.array(ingredientSchema),
  categories: z.array(z.enum(['breakfast', 'lunch', 'dinner'])).min(1, 'Selecciona al menos una categoría'),
});

type DishFormData = z.infer<typeof dishSchema>;

interface DishFormProps {
  dish?: Dish;
  onClose: () => void;
}

const CATEGORY_OPTIONS: { value: DishCategory; label: string; description: string }[] = [
  { value: 'breakfast', label: 'Desayuno', description: 'Ideal para iniciar el día' },
  { value: 'lunch', label: 'Comida', description: 'Pensado para la comida fuerte' },
  { value: 'dinner', label: 'Cena', description: 'Ligero o perfecto para la noche' },
];

export const DishForm: React.FC<DishFormProps> = ({ dish, onClose }) => {
  const { addDish, updateDish } = useMealPlannerStore();
  
  const { register, control, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<DishFormData>({
    resolver: zodResolver(dishSchema),
    defaultValues: dish ? {
      name: dish.name,
      ingredients: dish.ingredients.map(({ name, quantity }) => ({ name, quantity })),
      categories: dish.categories,
    } : {
      name: '',
      ingredients: [],
      categories: ['lunch'],
    },
  });

  const selectedCategories = watch('categories');

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'ingredients',
  });

  const onSubmit = async (data: DishFormData) => {
    try {
      if (dish) {
        await updateDish(dish.id, {
          ...data,
          ingredients: data.ingredients.map((ing, idx) => ({ ...ing, id: idx.toString() }))
        });
      } else {
        await addDish({
          ...data,
          ingredients: data.ingredients.map((ing, idx) => ({ ...ing, id: idx.toString() }))
        });
      }
      onClose();
    } catch (error) {
      console.error('Error saving dish:', error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-900/40 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-scale-in"
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-surface-100 bg-surface-50/50">
          <h2 className="text-xl font-bold text-surface-900 tracking-tight">
            {dish ? 'Editar Platillo' : 'Nuevo Platillo'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 text-surface-400 hover:text-surface-700 hover:bg-surface-100 rounded-xl transition-all"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 overflow-y-auto max-h-[75vh]">
          <div className="space-y-6">
            {/* Dish Name */}
            <div>
              <label className="block text-sm font-bold text-surface-700 uppercase tracking-wider mb-2">
                Nombre del Platillo
              </label>
              <input
                {...register('name')}
                autoFocus
                className={`w-full px-4 py-3 bg-surface-50 border rounded-2xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all font-medium ${
                  errors.name ? 'border-red-300 ring-1 ring-red-100' : 'border-surface-200'
                }`}
                placeholder="Ej: Tacos de Pastor"
              />
              {errors.name && (
                <p className="mt-1.5 text-xs font-bold text-red-500 uppercase tracking-tight">{errors.name.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-bold text-surface-700 uppercase tracking-wider">
                  Categorías
                </label>
                <span className="text-[11px] font-semibold text-surface-400">
                  Puedes elegir varias
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {CATEGORY_OPTIONS.map((option) => {
                  const isSelected = selectedCategories?.includes(option.value);
                  return (
                    <label
                      key={option.value}
                      className={`relative rounded-2xl border px-4 py-3 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-brand-300 bg-brand-50 shadow-sm'
                          : 'border-surface-200 bg-surface-50 hover:bg-white hover:border-surface-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        value={option.value}
                        {...register('categories')}
                        className="sr-only"
                      />
                      <p className={`text-sm font-bold ${isSelected ? 'text-brand-700' : 'text-surface-700'}`}>
                        {option.label}
                      </p>
                      <p className="mt-1 text-xs text-surface-500 font-medium leading-snug">
                        {option.description}
                      </p>
                    </label>
                  );
                })}
              </div>
              {errors.categories && (
                <p className="mt-2 text-xs font-bold text-red-500 uppercase tracking-tight">{errors.categories.message}</p>
              )}
            </div>

            {/* Ingredients */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="block text-sm font-bold text-surface-700 uppercase tracking-wider">
                  Ingredientes
                </label>
                <button
                  type="button"
                  onClick={() => append({ name: '', quantity: '' })}
                  className="flex items-center gap-1.5 text-xs font-bold text-brand-600 bg-brand-50 px-3 py-1.5 rounded-xl hover:bg-brand-100 transition-colors uppercase tracking-tight"
                >
                  <Plus size={16} />
                  Añadir
                </button>
              </div>

              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex gap-3 items-start animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                    <div className="flex-1">
                      <input
                        {...register(`ingredients.${index}.name` as const)}
                        className={`w-full px-4 py-2.5 bg-surface-50 border rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all text-sm font-medium ${
                          errors.ingredients?.[index]?.name ? 'border-red-300' : 'border-surface-200'
                        }`}
                        placeholder="Nombre"
                      />
                    </div>
                    <div className="w-24">
                      <input
                        {...register(`ingredients.${index}.quantity` as const)}
                        className={`w-full px-4 py-2.5 bg-surface-50 border rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all text-sm font-medium ${
                          errors.ingredients?.[index]?.quantity ? 'border-red-300' : 'border-surface-200'
                        }`}
                        placeholder="Cant."
                      />
                    </div>
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="p-2.5 text-surface-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all self-center"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {errors.ingredients && (
                <p className="mt-3 text-xs font-bold text-red-500 uppercase tracking-tight">{errors.ingredients.message}</p>
              )}
            </div>
          </div>

          <div className="mt-10 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-surface-200 text-surface-600 font-bold rounded-2xl hover:bg-surface-50 transition-all uppercase tracking-widest text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-brand-600 text-white font-bold rounded-2xl hover:bg-brand-700 transition-all shadow-premium hover:shadow-premium-hover disabled:opacity-50 uppercase tracking-widest text-xs"
            >
              <Save size={18} />
              {isSubmitting ? 'Guardando...' : 'Guardar Platillo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
