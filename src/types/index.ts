export interface Ingredient {
  id: string;
  name: string;
  quantity?: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  recipeCount?: number;
  checked: boolean;
  createdAt: number;
}

export type MealSlot = 'breakfast' | 'lunch' | 'dinner';
export type DishCategory = MealSlot;

export interface Dish {
  id: string;
  name: string;
  ingredients: Ingredient[];
  categories: DishCategory[];
  createdAt: number;
}

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export type DayMeals = Record<MealSlot, string[]>;

export interface WeeklyPlan {
  id: string; // usually week-starting-date
  weekStart: string; // ISO date string
  days: Record<DayOfWeek, DayMeals>;
}

export interface MealPlannerState {
  dishes: Dish[];
  weeklyPlan: WeeklyPlan | null;
  shoppingList: ShoppingItem[];
  isLoading: boolean;
  error: string | null;
}
