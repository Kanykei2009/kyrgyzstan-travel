export interface BudgetInput { nights: number; people: number; room: number; food: number; transport: number; activities: number; other: number }

/** Trip budget calculator: one room per two people, meals for nights + 1 days. All amounts in KGS. */
export function calcBudget(v: BudgetInput) {
  const rooms = Math.ceil(v.people / 2);
  const accommodation = v.nights * v.room * rooms;
  const food = v.food * v.people * (v.nights + 1);
  const total = accommodation + food + v.transport + v.activities + v.other;
  return { accommodation, food, transport: v.transport, activities: v.activities, other: v.other, total, perPerson: v.people ? Math.round(total / v.people) : total };
}
