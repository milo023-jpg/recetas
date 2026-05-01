import React, { useEffect, useState } from 'react';
import { useMealPlannerStore } from './store/useMealPlannerStore';
import { Planner } from './features/planner/Planner';
import { ShoppingList } from './features/shopping-list/ShoppingList';
import { Plus, ShoppingCart, Calendar as CalendarIcon, Utensils } from 'lucide-react';
import { DishForm } from './features/dish/DishForm.tsx';

const App: React.FC = () => {
  const { fetchData, isLoading, error } = useMealPlannerStore();
  const [isDishFormOpen, setIsDishFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'planner' | 'shopping'>('planner');

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50 text-red-600 p-4">
        <div className="bg-white p-6 rounded-2xl shadow-premium border border-red-100 max-w-md w-full text-center">
          <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
          <p>{error}</p>
          <button
            onClick={() => fetchData()}
            className="mt-4 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-surface-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-surface-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-brand-600 p-2 rounded-xl text-white">
              <Utensils size={24} />
            </div>
            <h1 className="text-xl font-bold text-surface-900 tracking-tight">MealPlanner</h1>
          </div>

          <div className="flex items-center gap-2 bg-surface-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('planner')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'planner'
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-surface-600 hover:text-surface-900'
                }`}
            >
              <CalendarIcon size={18} />
              <span className="hidden sm:inline">Planner</span>
            </button>
            <button
              onClick={() => setActiveTab('shopping')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'shopping'
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-surface-600 hover:text-surface-900'
                }`}
            >
              <ShoppingCart size={18} />
              <span className="hidden sm:inline">Shopping List</span>
            </button>
          </div>

          <button
            onClick={() => setIsDishFormOpen(true)}
            className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-brand-700 transition-all shadow-premium active:scale-95"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">New Dish</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center bg-surface-50">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
              <p className="text-surface-500 font-medium">Loading your plan...</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {activeTab === 'planner' ? (
              <Planner />
            ) : (
              <div className="flex-1 overflow-auto">
                <div className="max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8">
                  <ShoppingList />
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Dish Form Modal */}
      {isDishFormOpen && (
        <DishForm onClose={() => setIsDishFormOpen(false)} />
      )}
    </div>
  );
};

export default App;
