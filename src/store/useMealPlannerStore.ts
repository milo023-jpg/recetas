import { create } from 'zustand';
import type { Dish, WeeklyPlan, DayOfWeek, MealPlannerState, MealSlot, DayMeals, ShoppingItem } from '../types';
import { dishesService, plansService, shoppingListService } from '../services/db';
import { format, startOfWeek } from 'date-fns';

interface MealPlannerActions {
  fetchData: (weekId?: string) => Promise<void>;
  addDish: (dish: Omit<Dish, 'id' | 'createdAt'>) => Promise<void>;
  updateDish: (id: string, dish: Partial<Dish>) => Promise<void>;
  deleteDish: (id: string) => Promise<void>;
  assignDishToDay: (dishId: string, day: DayOfWeek, slot: MealSlot) => Promise<void>;
  removeDishFromDay: (day: DayOfWeek, slot: MealSlot, index: number) => Promise<void>;
  reorderDayDishes: (day: DayOfWeek, slot: MealSlot, oldIndex: number, newIndex: number) => Promise<void>;
  moveDishBetweenDays: (
    sourceDay: DayOfWeek,
    targetDay: DayOfWeek,
    sourceSlot: MealSlot,
    targetSlot: MealSlot,
    oldIndex: number,
    newIndex: number
  ) => Promise<void>;
  toggleShoppingItem: (id: string) => Promise<void>;
  regenerateShoppingList: () => Promise<void>;
}

const getCurrentWeekId = () => format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
const DAYS: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const createEmptyDayMeals = (): DayMeals => ({
  breakfast: [],
  lunch: [],
  dinner: [],
});

const normalizeDish = (dish: Dish): Dish => ({
  ...dish,
  categories: dish.categories?.length ? dish.categories : ['lunch'],
});

const normalizeWeeklyPlan = (plan: WeeklyPlan | null, weekId: string): WeeklyPlan => {
  if (!plan) {
    return {
      id: weekId,
      weekStart: weekId,
      days: DAYS.reduce((acc, day) => {
        acc[day] = createEmptyDayMeals();
        return acc;
      }, {} as Record<DayOfWeek, DayMeals>)
    };
  }

  const normalizedDays = DAYS.reduce((acc, day) => {
    const rawDay = plan.days?.[day];

    if (Array.isArray(rawDay)) {
      acc[day] = {
        breakfast: [],
        lunch: rawDay,
        dinner: [],
      };
      return acc;
    }

    acc[day] = {
      breakfast: rawDay?.breakfast ?? [],
      lunch: rawDay?.lunch ?? [],
      dinner: rawDay?.dinner ?? [],
    };
    return acc;
  }, {} as Record<DayOfWeek, DayMeals>);

  return {
    ...plan,
    weekStart: plan.weekStart || weekId,
    days: normalizedDays,
  };
};

export const useMealPlannerStore = create<MealPlannerState & MealPlannerActions>((set, get) => ({
  dishes: [],
  weeklyPlan: null,
  shoppingList: [],
  isLoading: false,
  error: null,

  fetchData: async (weekId) => {
    set({ isLoading: true, error: null });
    try {
      const currentWeekId = weekId || getCurrentWeekId();
      const [dishes, plan, shoppingList] = await Promise.all([
        dishesService.getAll(),
        plansService.getPlan(currentWeekId),
        shoppingListService.getList()
      ]);
      const initialPlan = normalizeWeeklyPlan(plan, currentWeekId);
      set({ 
        dishes: dishes.map(normalizeDish), 
        weeklyPlan: initialPlan, 
        shoppingList: shoppingList || [],
        isLoading: false 
      });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  addDish: async (dishData) => {
    try {
      const newDish = await dishesService.add({
        ...dishData,
        createdAt: Date.now()
      });
      set(state => ({ dishes: [normalizeDish(newDish), ...state.dishes] }));
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },

  updateDish: async (id, dishData) => {
    try {
      await dishesService.update(id, dishData);
      set(state => ({
        dishes: state.dishes.map(d => d.id === id ? normalizeDish({ ...d, ...dishData }) : d)
      }));
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },

  deleteDish: async (id) => {
    try {
      await dishesService.delete(id);
      set(state => ({
        dishes: state.dishes.filter(d => d.id !== id),
        // Also remove from plan if exists
        weeklyPlan: state.weeklyPlan ? {
          ...state.weeklyPlan,
          days: Object.keys(state.weeklyPlan.days).reduce((acc, day) => {
            const meals = state.weeklyPlan!.days[day as DayOfWeek];
            acc[day as DayOfWeek] = {
              breakfast: meals.breakfast.filter(dishId => dishId !== id),
              lunch: meals.lunch.filter(dishId => dishId !== id),
              dinner: meals.dinner.filter(dishId => dishId !== id),
            };
            return acc;
          }, {} as Record<DayOfWeek, DayMeals>)
        } : null
      }));
      
      const { weeklyPlan } = get();
      if (weeklyPlan) await plansService.savePlan(weeklyPlan);
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },

  assignDishToDay: async (dishId, day, slot) => {
    const { weeklyPlan } = get();
    if (!weeklyPlan) return;

    const newPlan = {
      ...weeklyPlan,
      days: {
        ...weeklyPlan.days,
        [day]: {
          ...weeklyPlan.days[day],
          [slot]: [...weeklyPlan.days[day][slot], dishId]
        }
      }
    };

    set({ weeklyPlan: newPlan });
    await plansService.savePlan(newPlan);
  },

  removeDishFromDay: async (day, slot, index) => {
    const { weeklyPlan } = get();
    if (!weeklyPlan) return;

    const updatedSlot = [...weeklyPlan.days[day][slot]];
    updatedSlot.splice(index, 1);

    const newPlan = {
      ...weeklyPlan,
      days: {
        ...weeklyPlan.days,
        [day]: {
          ...weeklyPlan.days[day],
          [slot]: updatedSlot
        }
      }
    };

    set({ weeklyPlan: newPlan });
    await plansService.savePlan(newPlan);
  },

  reorderDayDishes: async (day, slot, oldIndex, newIndex) => {
    const { weeklyPlan } = get();
    if (!weeklyPlan) return;

    const updatedSlot = [...weeklyPlan.days[day][slot]];
    const [moved] = updatedSlot.splice(oldIndex, 1);
    updatedSlot.splice(newIndex, 0, moved);

    const newPlan = {
      ...weeklyPlan,
      days: {
        ...weeklyPlan.days,
        [day]: {
          ...weeklyPlan.days[day],
          [slot]: updatedSlot
        }
      }
    };

    set({ weeklyPlan: newPlan });
    await plansService.savePlan(newPlan);
  },

  moveDishBetweenDays: async (sourceDay, targetDay, sourceSlot, targetSlot, oldIndex, newIndex) => {
    const { weeklyPlan } = get();
    if (!weeklyPlan) return;

    const sourceDishes = [...weeklyPlan.days[sourceDay][sourceSlot]];
    const targetDishes = [...weeklyPlan.days[targetDay][targetSlot]];
    const [moved] = sourceDishes.splice(oldIndex, 1);
    targetDishes.splice(newIndex, 0, moved);

    const newPlan = {
      ...weeklyPlan,
      days: {
        ...weeklyPlan.days,
        [sourceDay]: {
          ...weeklyPlan.days[sourceDay],
          [sourceSlot]: sourceDishes
        },
        [targetDay]: {
          ...weeklyPlan.days[targetDay],
          [targetSlot]: targetDishes
        }
      }
    };

    set({ weeklyPlan: newPlan });
    await plansService.savePlan(newPlan);
  },

  toggleShoppingItem: async (id) => {
    const { shoppingList } = get();
    const newList = shoppingList.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    set({ shoppingList: newList });
    await shoppingListService.saveList(newList);
  },

  regenerateShoppingList: async () => {
    const { weeklyPlan, dishes } = get();
    if (!weeklyPlan) return;

    const allDishIds = Object.values(weeklyPlan.days).flatMap((dayMeals) => [
      ...dayMeals.breakfast,
      ...dayMeals.lunch,
      ...dayMeals.dinner,
    ]);

    const ingredientsMap: Record<string, { quantities: string[]; dishIds: Set<string> }> = {};

    allDishIds.forEach(id => {
      const dish = dishes.find(d => d.id === id);
      if (dish) {
        dish.ingredients.forEach(ing => {
          const name = ing.name.toLowerCase().trim();
          if (!ingredientsMap[name]) {
            ingredientsMap[name] = { quantities: [], dishIds: new Set<string>() };
          }
          ingredientsMap[name].dishIds.add(dish.id);
          if (ing.quantity && ing.quantity.trim()) {
            ingredientsMap[name].quantities.push(ing.quantity.trim());
          }
        });
      }
    });

    const newList: ShoppingItem[] = Object.entries(ingredientsMap).map(([name, data], index) => ({
      id: `${Date.now()}-${index}`,
      name,
      quantity: data.quantities.length > 0 ? data.quantities.join(', ') : '',
      recipeCount: data.dishIds.size,
      checked: false,
      createdAt: Date.now() + index
    })).sort((a, b) => a.name.localeCompare(b.name));

    set({ shoppingList: newList });
    await shoppingListService.saveList(newList);
  }
}));
