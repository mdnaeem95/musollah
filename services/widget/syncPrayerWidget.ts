/**
 * Keeps the iOS prayer widget supplied with official times for this month and
 * the next, so it stays correct across month and year changes.
 */

import { Platform } from 'react-native';
import { cache, TTL } from '../../api/client/storage';
import { fetchPrayerTimesForDates } from '../../api/services/prayer/api/firebase';
import type { DailyPrayerTime } from '../../api/services/prayer/types';
import { CACHE_KEYS } from '../../constants/prayer.constants';
import { updatePrayerTimesWidget } from '../../utils/widgetBridge';
import { getMonthDateKeys, getWidgetMonths, type WidgetMonth } from '../../utils/widgetMonths';
import { createLogger } from '../logging/logger';

const logger = createLogger('Widget Sync');

async function loadMonth(target: WidgetMonth): Promise<DailyPrayerTime[]> {
  const dateKeys = getMonthDateKeys(target);
  const cacheKey = `${CACHE_KEYS.MONTHLY_TIMES}_${target.year}_${target.month}`;

  const cached = cache.get<DailyPrayerTime[]>(cacheKey);
  if (Array.isArray(cached) && cached.length === dateKeys.length) {
    return cached;
  }

  const days = await fetchPrayerTimesForDates(target.year, dateKeys);

  // Never cache a part-uploaded month, or the gap would last for the whole TTL.
  if (days.length === dateKeys.length) {
    cache.set(cacheKey, days, TTL.ONE_MONTH);
  } else {
    logger.warn('Month is incomplete in Firestore', {
      ...target,
      found: days.length,
      expected: dateKeys.length,
    });
  }

  return days;
}

export async function syncPrayerWidget(now: Date = new Date()): Promise<void> {
  if (Platform.OS !== 'ios') return;

  // Settled separately: next month may not be uploaded yet (every December),
  // and that must not stop this month from reaching the widget.
  const results = await Promise.allSettled(getWidgetMonths(now).map(loadMonth));

  const days = results.flatMap((result) => {
    if (result.status === 'fulfilled') return result.value;
    logger.error('Failed to load a month for the widget', result.reason);
    return [];
  });

  // Saving replaces everything the widget has. Without today (offline, say),
  // what it already holds is better than what was just loaded.
  const today = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
  if (!days.some((day) => day.date === today)) {
    logger.warn('Today is not in the loaded times, keeping the saved widget data', { today });
    return;
  }

  await updatePrayerTimesWidget(days);
}
