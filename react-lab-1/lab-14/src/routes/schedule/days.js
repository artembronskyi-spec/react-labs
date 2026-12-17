// Дні, на які є розклад. Без ?day= в адресі «Розклад» показує перший день.
export const days = ['2026-12-08', '2026-12-09', '2026-12-10']

// День, який показує «Розклад» для query адреси searchParams: ?day=…, якщо
// такий день є в days, інакше перший день.
export function chosenDay(searchParams) {
  const asked = searchParams.get('day')
  return days.includes(asked) ? asked : days[0]
}
