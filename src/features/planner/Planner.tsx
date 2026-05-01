import React from 'react';
import {
  DndContext,
  DragOverlay,
  pointerWithin,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type {
  DragEndEvent,
  DragStartEvent,
} from '@dnd-kit/core';
import { defaultDropAnimationSideEffects } from '@dnd-kit/core';
import {
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { DayColumn } from './DayColumn.tsx';
import { useMealPlannerStore } from '../../store/useMealPlannerStore';
import type { DayOfWeek, Dish, MealSlot } from '../../types';
import { DishCard } from '../dish/DishCard.tsx';
import { DishLibrary } from '../dish/DishLibrary.tsx';


const DAYS: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const MEAL_SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner'];

export const Planner: React.FC = () => {
  const { weeklyPlan, dishes, reorderDayDishes, moveDishBetweenDays, assignDishToDay } = useMealPlannerStore();
  const [activeDish, setActiveDish] = React.useState<Dish | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  if (!weeklyPlan) return null;

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const activeId = active.id.toString();
    const [type, ...parts] = activeId.split('-');

    if (type === 'library') {
      const dishId = parts[0];
      const dish = dishes.find(d => d.id === dishId);
      if (dish) setActiveDish(dish);
    } else if (type === 'plan' && weeklyPlan) {
      const day = parts[0] as DayOfWeek;
      const slot = parts[1] as MealSlot;
      const index = parseInt(parts[2]);
      const dishId = weeklyPlan.days[day][slot][index];
      const dish = dishes.find(d => d.id === dishId);
      if (dish) setActiveDish(dish);
    }
  };



  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) {
      setActiveDish(null);
      return;
    }

    const activeId = active.id.toString();
    const overId = over.id.toString();

    if (overId === 'library-droppable') {
      setActiveDish(null);
      return;
    }

    // Parse IDs
    // activeId is either "library-{dishId}" or "plan-{day}-{index}"
    // overId can be "{day}" (column) or "plan-{day}-{index}" (specific spot)

    const [activeType, ...activeParts] = activeId.split('-');
    const [overType, ...overParts] = overId.split('-');

    // Target day/slot calculation
    let targetDay: DayOfWeek | null = null;
    let targetSlot: MealSlot | null = null;

    const directSlotMatch = overId.split('-');
    if (directSlotMatch.length === 2 && DAYS.includes(directSlotMatch[0] as DayOfWeek) && MEAL_SLOTS.includes(directSlotMatch[1] as MealSlot)) {
      targetDay = directSlotMatch[0] as DayOfWeek;
      targetSlot = directSlotMatch[1] as MealSlot;
    } else if (overType === 'plan') {
      targetDay = overParts[0] as DayOfWeek;
      targetSlot = overParts[1] as MealSlot;
    }

    if (!targetDay || !targetSlot) {
      setActiveDish(null);
      return;
    }

    if (activeType === 'library') {
      const dishId = activeParts[0];
      assignDishToDay(dishId, targetDay, targetSlot);
    }
    else if (activeType === 'plan') {
      const sourceDay = activeParts[0] as DayOfWeek;
      const sourceSlot = activeParts[1] as MealSlot;
      const oldIndex = parseInt(activeParts[2]);

      if (sourceDay === targetDay && sourceSlot === targetSlot) {
        // Reorder within same day
        const overIndex = overType === 'plan' ? parseInt(overParts[2]) : weeklyPlan.days[targetDay][targetSlot].length;
        reorderDayDishes(sourceDay, sourceSlot, oldIndex, overIndex);
      } else {
        // Move between days
        const overIndex = overType === 'plan' ? parseInt(overParts[2]) : weeklyPlan.days[targetDay][targetSlot].length;
        moveDishBetweenDays(sourceDay, targetDay, sourceSlot, targetSlot, oldIndex, overIndex);
      }
    }

    setActiveDish(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden w-full h-full bg-surface-50/30">
        <div className="flex-1 overflow-x-auto overflow-y-hidden p-4 sm:p-6 lg:p-8 custom-scrollbar">
          <div className="flex flex-nowrap lg:grid lg:grid-cols-7 gap-4 pb-4 min-w-max lg:min-w-0">
            {DAYS.map(day => (
              <DayColumn
                key={day}
                day={day}
                meals={weeklyPlan.days[day]}
                dishes={dishes}
              />
            ))}
          </div>
        </div>

        <aside className="w-full lg:w-[450px] xl:w-[500px] h-[350px] lg:h-auto overflow-hidden border-t lg:border-t-0 lg:border-l border-surface-200 bg-white shadow-2xl z-10 transition-all">
          <DishLibrary />
        </aside>
      </div>

      <DragOverlay dropAnimation={{
        sideEffects: defaultDropAnimationSideEffects({
          styles: {
            active: {
              opacity: '0.5',
            },
          },
        }),
      }}>
        {activeDish ? (
          <div className="w-full max-w-[200px] rotate-3 scale-105 transition-transform">
            <DishCard dish={activeDish} isOverlay />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
