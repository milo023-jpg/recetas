import React from 'react';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { useMealPlannerStore } from '../../store/useMealPlannerStore';
import { DishCard } from './DishCard.tsx';
import { Search } from 'lucide-react';
import type { DishCategory } from '../../types';

const FILTER_OPTIONS: { value: 'all' | DishCategory; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'breakfast', label: 'Desayuno' },
  { value: 'lunch', label: 'Comida' },
  { value: 'dinner', label: 'Cena' },
];

export const DishLibrary: React.FC = () => {
  const { dishes } = useMealPlannerStore();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<'all' | DishCategory>('all');

  const { setNodeRef } = useDroppable({
    id: 'library-droppable'
  });

  const filteredDishes = dishes.filter((dish) => {
    const matchesSearch = dish.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || dish.categories.includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  return (
    <div ref={setNodeRef} className="h-full flex flex-col p-4 sm:p-6 bg-white overflow-hidden">
      <div className="flex items-start justify-between mb-4 gap-4 flex-wrap">
        <div className="min-w-[220px]">
          <h2 className="text-lg font-bold text-surface-900 tracking-tight">Tus Platillos</h2>
          <p className="text-xs text-surface-500 font-medium">Arrastra tus favoritos al plan de hoy</p>

          <div className="mt-3 flex flex-wrap gap-2">
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setSelectedCategory(option.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide transition-colors ${
                  selectedCategory === option.value
                    ? 'bg-brand-600 text-white'
                    : 'bg-surface-100 text-surface-600 hover:bg-surface-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
          <input
            type="text"
            placeholder="Buscar platillo..."
            className="w-full pl-10 pr-4 py-2 bg-surface-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-brand-500 transition-all font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredDishes.length > 0 ? (
            filteredDishes.map(dish => (
              <DraggableLibraryDish key={dish.id} dish={dish} />
            ))
          ) : (
            <div className="col-span-full py-12 flex flex-col items-center justify-center border-2 border-dashed border-surface-100 rounded-2xl px-10 text-center">
              <p className="text-surface-400 text-sm font-medium">No se encontraron platillos</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const DraggableLibraryDish: React.FC<{ dish: any }> = ({ dish }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging
  } = useDraggable({
    id: `library-${dish.id}`,
    data: { dish }
  });

  return (
    <div
      ref={setNodeRef}
      className={`transition-opacity cursor-grab active:cursor-grabbing select-none touch-none ${isDragging ? 'opacity-30' : 'opacity-100'}`}
      {...listeners}
      {...attributes}
    >
      <DishCard dish={dish} isDraggable />
    </div>
  );
};
