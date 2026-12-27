/**
 * Date helpers for the iOS prayer widget. Pure functions, no app imports.
 */

export interface WidgetMonth {
  year: number;
  month: number; // 1-12
}

/**
 * The months the widget needs: this one and the next.
 *
 * The widget only reads what the app last saved, so without next month's data
 * it has nothing to show from midnight on the 1st until the app is opened.
 */
export function getWidgetMonths(now: Date): [WidgetMonth, WidgetMonth] {
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  return [
    { year, month },
    month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 },
  ];
}

/** Every date in a month, in the timetable's own D/M/YYYY format. */
export function getMonthDateKeys({ year, month }: WidgetMonth): string[] {
  const days = new Date(year, month, 0).getDate();
  return Array.from({ length: days }, (_, i) => `${i + 1}/${month}/${year}`);
}
