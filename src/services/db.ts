import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  deleteDoc, 
  query, 
  orderBy, 
  updateDoc,
  getDoc
} from "firebase/firestore";
import { db } from "./firebase";
import type { Dish, WeeklyPlan } from "../types";

const USER_ID = "default_user"; // Simple persistence for MVP without auth

const dishesRef = collection(db, `users/${USER_ID}/dishes`);
const plansRef = collection(db, `users/${USER_ID}/weeklyPlans`);

export const dishesService = {
  async getAll(): Promise<Dish[]> {
    const q = query(dishesRef, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Dish));
  },

  async add(dish: Omit<Dish, "id">): Promise<Dish> {
    const newDoc = doc(dishesRef);
    const dishData = { ...dish, id: newDoc.id };
    await setDoc(newDoc, dishData);
    return dishData as Dish;
  },

  async update(id: string, dish: Partial<Dish>): Promise<void> {
    const docRef = doc(dishesRef, id);
    await updateDoc(docRef, dish);
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(dishesRef, id));
  }
};

export const plansService = {
  async getPlan(weekId: string): Promise<WeeklyPlan | null> {
    const docRef = doc(plansRef, weekId);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return snapshot.data() as WeeklyPlan;
    }
    return null;
  },

  async savePlan(plan: WeeklyPlan): Promise<void> {
    const docRef = doc(plansRef, plan.id);
    await setDoc(docRef, plan);
  }
};

export const shoppingListService = {
  async getList(): Promise<any[]> {
    const docRef = doc(db, `users/${USER_ID}/shoppingList`, "current");
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return snapshot.data().items || [];
    }
    return [];
  },

  async saveList(items: any[]): Promise<void> {
    const docRef = doc(db, `users/${USER_ID}/shoppingList`, "current");
    await setDoc(docRef, { items });
  }
};
