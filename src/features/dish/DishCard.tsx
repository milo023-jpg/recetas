import React, { useState } from 'react';
import type { Dish, DishCategory } from '../../types';
import { ChevronDown, ChevronUp, Trash2, Edit } from 'lucide-react';
import { useMealPlannerStore } from '../../store/useMealPlannerStore';
import { DishForm } from './DishForm.tsx';

interface DishCardProps {
  dish: Dish;
  isDraggable?: boolean;
  isOverlay?: boolean;
}

const CATEGORY_LABELS: Record<DishCategory, string> = {
  breakfast: 'Desayuno',
  lunch: 'Comida',
  dinner: 'Cena',
};

export const DishCard: React.FC<DishCardProps> = ({ dish, isDraggable, isOverlay }) => {
  const [showIngredients, setShowIngredients] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { deleteDish } = useMealPlannerStore();

  return (
    <div className={`relative bg-white rounded-2xl p-4 border border-surface-200 h-full flex flex-col transition-all shadow-premium hover:shadow-premium-hover ${
      isOverlay ? 'shadow-2xl ring-2 ring-brand-500' : ''
    } ${isDraggable ? 'cursor-grab active:cursor-grabbing' : ''}`}>
      
      <div className="flex-1">

        <div className="flex items-start justify-between gap-2">
          <h4 className="font-bold text-surface-900 line-clamp-2 leading-tight flex-1">
            {dish.name}
          </h4>
          
          {!isOverlay && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="p-1.5 text-surface-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                title="Editar platillo"
              >
                <Edit size={16} />
              </button>
              {!isDraggable && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteDish(dish.id);
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="p-1.5 text-surface-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Eliminar platillo"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {dish.categories.map((category) => (
            <span
              key={category}
              className="text-[10px] font-bold text-surface-600 bg-surface-100 px-2 py-0.5 rounded-full uppercase tracking-wide"
            >
              {CATEGORY_LABELS[category]}
            </span>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-[10px] font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
            {dish.ingredients.length} {dish.ingredients.length === 1 ? 'Ingrediente' : 'Ingredientes'}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowIngredients(!showIngredients);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className="text-surface-400 hover:text-brand-600 p-1 rounded-lg hover:bg-surface-50 transition-all"
          >
            {showIngredients ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>

        {showIngredients && (
          <div className="mt-4 pt-3 border-t border-surface-100 animate-slide-up">
            <ul className="space-y-1.5">
              {dish.ingredients.map((ing, i) => (
                <li key={i} className="text-xs text-surface-600 flex justify-between gap-2">
                  <span className="font-medium truncate">{ing.name}</span>
                  <span className="font-bold text-surface-400 shrink-0">{ing.quantity || ''}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {isEditing && (
        <DishForm dish={dish} onClose={() => setIsEditing(false)} />
      )}
    </div>
  );
};
