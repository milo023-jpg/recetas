# 🧠 📋 MATRIZ DE REQUERIMIENTOS — APP DE PLANIFICACIÓN DE COMIDAS

## 🧩 1. Descripción del sistema

**Nombre del proyecto:** Meal Planner MVP  
**Tipo:** Web App (responsive)  

**Objetivo:**
- Crear platillos con ingredientes
- Planificar comidas en calendario semanal con drag & drop
- Generar lista de compras automática

---

## 🎯 2. Alcance del MVP

### Incluye:
- CRUD de platillos
- Drag & drop
- Persistencia
- Lista de compras

### No incluye:
- Imágenes
- Login complejo
- IA

---

## 👤 3. Usuario

- Usuario individual

---

## 🧱 4. Entidades

### Platillo
```json
{
  "id": "string",
  "name": "string",
  "ingredients": [
    { "name": "string", "quantity": "string" }
  ],
  "createdAt": "timestamp"
}
```

### Plan semanal
```json
{
  "id": "string",
  "weekStart": "date",
  "days": {
    "monday": [],
    "tuesday": [],
    "wednesday": [],
    "thursday": [],
    "friday": [],
    "saturday": [],
    "sunday": []
  }
}
```

---

## 🖥️ 5. Módulos

### Planner
- Calendario semanal
- Lista de platillos
- Drag & drop

### Gestión de platillos
- Crear
- Editar
- Eliminar

### Lista de compras
- Agrupación de ingredientes

---

## 🎨 6. Componentes

- DishCard
- DayColumn
- DishForm
- ShoppingList

---

## ⚙️ 7. Reglas

- Platillos pueden repetirse
- Días pueden tener múltiples platillos
- Ingredientes simples
- Eliminación global

---

## 🔄 8. Estado

```ts
{
  dishes: [],
  weeklyPlan: {}
}
```

Acciones:
- addDish
- updateDish
- deleteDish
- assignDishToDay
- removeDishFromDay

---

## 🔌 9. Stack

- React + TypeScript
- Tailwind
- Zustand
- Firebase Firestore
- dnd-kit

---

## 💾 10. Persistencia

users/{userId}/dishes/{dishId}  
users/{userId}/weeklyPlans/{weekId}

---

## 📱 11. Responsividad

- Mobile: scroll horizontal
- Desktop: grid completo

---

## ⚠️ 12. Casos límite

- Sin platillos
- Días vacíos
- Ingredientes vacíos
- Duplicados agrupados

---

## 🚀 13. Criterios de aceptación

- CRUD funcional
- Drag & drop funcional
- Persistencia correcta
- Lista de compras correcta
- Responsive

---

## 🧠 14. Prompt

Construye una app meal planner con:
- React + TypeScript + Tailwind
- Drag & drop con dnd-kit
- CRUD de platillos
- Firebase Firestore
- Zustand
- UI responsive
