import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Dish, DayOfWeek, MealSlot } from '../../types';
import { useMealPlannerStore } from '../../store/useMealPlannerStore';
import { X } from 'lucide-react';

interface DraggablePlanDishProps {
  dish: Dish;
  id: string;
  day: DayOfWeek;
  slot: MealSlot;
  index: number;
}

export const DraggablePlanDish: React.FC<DraggablePlanDishProps> = ({ dish, id, day, slot, index }) => {
  const { removeDishFromDay } = useMealPlannerStore();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group bg-white p-3 rounded-xl border border-surface-200 shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing select-none touch-none ${
        isDragging ? 'z-50' : 'z-0'
      }`}
      {...attributes}
      {...listeners}
    >
      <div className="pr-6">
        <p className="text-sm font-semibold text-surface-900 leading-tight">{dish.name}</p>
        <p className="text-[10px] text-surface-500 mt-1 uppercase font-bold tracking-tighter">
          {dish.ingredients.length} Ingredientes
        </p>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          removeDishFromDay(day, slot, index);
        }}
        onPointerDown={(e) => e.stopPropagation()} // Prevent drag start when clicking delete
        className="absolute top-2 right-2 p-1 text-surface-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
      >
        <X size={14} />
      </button>
    </div>
  );
};
