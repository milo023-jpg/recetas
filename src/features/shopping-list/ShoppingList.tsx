import React, { useMemo, useState } from 'react';
import { useMealPlannerStore } from '../../store/useMealPlannerStore';
import { ShoppingBag, ChevronRight, CheckCircle2, Clipboard, RefreshCw, Printer } from 'lucide-react';

export const ShoppingList: React.FC = () => {
  const { shoppingList, toggleShoppingItem, regenerateShoppingList } = useMealPlannerStore();
  const [pendingReorder, setPendingReorder] = useState<string | null>(null);

  const sortedIngredients = useMemo(() => {
    return [...shoppingList].sort((a, b) => {
      const aChecked = a.id === pendingReorder ? !a.checked : a.checked;
      const bChecked = b.id === pendingReorder ? !b.checked : b.checked;

      if (aChecked !== bChecked) {
        return aChecked ? 1 : -1;
      }
      return a.name.localeCompare(b.name);
    });
  }, [shoppingList, pendingReorder]);

  const handleToggle = (id: string) => {
    setPendingReorder(id);
    toggleShoppingItem(id);
    setTimeout(() => {
      setPendingReorder(null);
    }, 1000); // 1 second delay before moving to bottom
  };

  const completedCount = shoppingList.filter(i => i.checked).length;
  const totalCount = shoppingList.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const formatRecipeCount = (count?: number) => {
    const total = count ?? 0;
    return `${total} ${total === 1 ? 'receta' : 'recetas'}`;
  };

  const copyToClipboard = () => {
    const text = sortedIngredients
      .map((i) => {
        const details = [i.quantity, formatRecipeCount(i.recipeCount)].filter(Boolean).join(' · ');
        return `${i.name}: ${details}`;
      })
      .join('\n');
    navigator.clipboard.writeText(text);
    alert('¡Lista copiada al portapapeles!');
  };

  const handlePrint = () => {
    window.print();
  };

  if (shoppingList.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center animate-fade-in">
        <div className="bg-surface-100 p-6 rounded-3xl mb-4 text-surface-400">
          <ShoppingBag size={48} />
        </div>
        <h3 className="text-xl font-bold text-surface-900 mb-2">Tu lista está vacía</h3>
        <p className="text-surface-500 max-w-xs font-medium mb-6">
          Genera tu lista a partir de los platillos en tu calendario.
        </p>
        <button
          onClick={regenerateShoppingList}
          className="flex items-center gap-2 bg-brand-600 text-white px-6 py-3 rounded-2xl font-bold shadow-premium hover:shadow-premium-hover transition-all"
        >
          <RefreshCw size={20} />
          Generar Lista
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto animate-slide-up pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-surface-900 tracking-tight">Lista de Compras</h2>
          <p className="text-surface-500 font-medium mt-1">Checklist interactiva y persistente</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button 
            onClick={regenerateShoppingList}
            className="flex items-center gap-2 bg-white border border-surface-200 hover:border-brand-300 hover:text-brand-600 text-surface-600 px-3 py-2 rounded-xl transition-all font-bold text-xs uppercase tracking-wider"
          >
            <RefreshCw size={14} />
            Regenerar
          </button>
          <button 
            onClick={copyToClipboard}
            className="flex items-center gap-2 bg-surface-100 hover:bg-surface-200 text-surface-700 px-3 py-2 rounded-xl transition-all font-bold text-xs uppercase tracking-wider"
          >
            <Clipboard size={14} />
            Copiar
          </button>
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 bg-brand-50 hover:bg-brand-100 text-brand-700 px-3 py-2 rounded-xl transition-all font-bold text-xs uppercase tracking-wider"
          >
            <Printer size={14} />
            Imprimir
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-premium border border-surface-100 overflow-hidden">
        {/* Compact Progress Header Integrated */}
        <div className="bg-surface-50/50 p-4 border-b border-surface-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-black text-surface-400 uppercase tracking-[0.15em]">
              {completedCount} de {totalCount} comprados
            </p>
            <span className="text-[10px] font-black text-brand-600 bg-brand-100/50 px-2 py-0.5 rounded-md">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-surface-200/50 rounded-full overflow-hidden">
            <div 
              className="h-full bg-brand-500 transition-all duration-1000 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="divide-y divide-surface-100">
          {sortedIngredients.map((item) => (
            <div 
              key={item.id} 
              onClick={() => handleToggle(item.id)}
              className={`flex items-start gap-4 p-5 transition-all cursor-pointer select-none group ${
                item.checked ? 'bg-surface-50/50' : 'hover:bg-surface-50/30'
              }`}
            >
              <div className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-300 ${
                item.checked 
                  ? 'bg-brand-500 border-brand-500 scale-110' 
                  : 'border-surface-200 group-hover:border-brand-300'
              }`}>
                {item.checked && <CheckCircle2 size={16} className="text-white animate-scale-in" />}
              </div>
              
              <div className="flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h4 className={`font-bold capitalize tracking-tight transition-all duration-300 ${
                    item.checked 
                      ? 'text-surface-400 line-through' 
                      : 'text-surface-900'
                  }`}>
                    {item.name}
                  </h4>
                  <span className={`text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
                    item.checked ? 'text-surface-300' : 'text-surface-500'
                  }`}>
                    ({formatRecipeCount(item.recipeCount)})
                  </span>
                </div>
                {item.quantity && (
                  <p className={`text-sm font-medium mt-0.5 transition-all duration-300 ${
                    item.checked ? 'text-surface-300' : 'text-surface-500'
                  }`}>
                    {item.quantity}
                  </p>
                )}
              </div>
              
              {!item.checked && <ChevronRight size={18} className="text-surface-300 self-center" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
