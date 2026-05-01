import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import type { DayOfWeek, Dish, DayMeals, MealSlot } from '../../types';
import { DraggablePlanDish } from './DraggablePlanDish.tsx';
import { Coffee, SunMedium, MoonStar } from 'lucide-react';

interface DayColumnProps {
  day: DayOfWeek;
  meals: DayMeals;
  dishes: Dish[];
}

const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: 'Lunes',
  tuesday: 'Martes',
  wednesday: 'Miércoles',
  thursday: 'Jueves',
  friday: 'Viernes',
  saturday: 'Sábado',
  sunday: 'Domingo'
};

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: 'Desayuno',
  lunch: 'Comida',
  dinner: 'Cena'
};

const SLOT_ICONS: Record<MealSlot, React.ReactNode> = {
  breakfast: <Coffee size={14} />,
  lunch: <SunMedium size={14} />,
  dinner: <MoonStar size={14} />
};

const SLOT_STYLES: Record<MealSlot, string> = {
  breakfast: 'from-amber-50 to-orange-50 border-amber-100',
  lunch: 'from-emerald-50 to-teal-50 border-emerald-100',
  dinner: 'from-sky-50 to-indigo-50 border-sky-100'
};

export const DayColumn: React.FC<DayColumnProps> = ({ day, meals, dishes }) => {
  return (
    <div className="flex flex-col min-w-[200px] sm:min-w-[240px] lg:min-w-0 bg-white rounded-2xl shadow-premium border border-surface-200 overflow-hidden group">
      <div className="p-3 border-b transition-colors bg-surface-50 border-surface-200">
        <h3 className="text-sm font-bold uppercase tracking-wider text-center text-surface-500">
          {DAY_LABELS[day]}
        </h3>
      </div>

      <div className="flex-1 p-3 grid gap-3 min-h-[420px] bg-white">
        {(['breakfast', 'lunch', 'dinner'] as MealSlot[]).map((slot) => (
          <MealSlotSection
            key={slot}
            day={day}
            slot={slot}
            dishIds={meals[slot]}
            dishes={dishes}
          />
        ))}
      </div>
    </div>
  );
};

interface MealSlotSectionProps {
  day: DayOfWeek;
  slot: MealSlot;
  dishIds: string[];
  dishes: Dish[];
}

const MealSlotSection: React.FC<MealSlotSectionProps> = ({ day, slot, dishIds, dishes }) => {
  const droppableId = `${day}-${slot}`;
  const { setNodeRef, isOver } = useDroppable({
    id: droppableId
  });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-2xl border p-3 bg-gradient-to-br transition-all duration-200 min-h-[120px] ${
        isOver
          ? 'border-brand-300 bg-brand-50/80 scale-[1.01] shadow-sm'
          : SLOT_STYLES[slot]
      }`}
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-full bg-white/90 border border-white shadow-sm flex items-center justify-center text-surface-500">
          {SLOT_ICONS[slot]}
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-surface-500">
            {SLOT_LABELS[slot]}
          </p>
          <p className="text-[10px] text-surface-400 font-semibold">
            {dishIds.length === 0 ? 'Sin platillo asignado' : `${dishIds.length} platillo${dishIds.length === 1 ? '' : 's'}`}
          </p>
        </div>
      </div>

      <SortableContext
        id={droppableId}
        items={dishIds.map((_, index) => `plan-${day}-${slot}-${index}`)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2.5">
          {dishIds.map((id, index) => {
            const dish = dishes.find(d => d.id === id);
            if (!dish) return null;
            return (
              <DraggablePlanDish
                key={`plan-${day}-${slot}-${index}`}
                dish={dish}
                id={`plan-${day}-${slot}-${index}`}
                day={day}
                slot={slot}
                index={index}
              />
            );
          })}
        </div>
      </SortableContext>

      {dishIds.length === 0 && !isOver && (
        <div className="h-[52px] flex items-center justify-center rounded-xl border border-dashed border-surface-300 bg-white/60">
          <p className="text-[10px] font-bold text-surface-400 uppercase tracking-widest text-center px-4">
            Arrastra aquí
          </p>
        </div>
      )}
    </div>
  );
};
