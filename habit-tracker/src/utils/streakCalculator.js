export function getTodayStr() {
  return new Date().toISOString().split('T')[0];
}

export function formatDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function calculateStreak(completions) {
  if (!completions || completions.length === 0) return 0;

  const sorted = [...completions].sort((a, b) => b.localeCompare(a));
  const today = getTodayStr();
  const yesterday = getPrevDay(today);

  // Streak must include today or yesterday to be active
  if (sorted[0] !== today && sorted[0] !== yesterday) return 0;

  let streak = 0;
  let current = sorted[0];

  for (const date of sorted) {
    if (date === current) {
      streak++;
      current = getPrevDay(current);
    } else {
      break;
    }
  }

  return streak;
}

export function isCompletedToday(completions) {
  return completions.includes(getTodayStr());
}

function getPrevDay(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  date.setDate(date.getDate() - 1);
  return date.toISOString().split('T')[0];
}

export function getLast7Days() {
  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

export function getCurrentWeek() {
  const today = new Date();
  const dayOfWeek = (today.getDay() + 6) % 7; // Mon=0
  const monday = new Date(today);
  monday.setDate(today.getDate() - dayOfWeek);
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

export function isHabitScheduledOnDay(habit, dateStr) {
  if (!habit.recurrence || habit.recurrence.type === 'daily') return true;
  const date = new Date(dateStr + 'T00:00:00');
  return habit.recurrence.days.includes(date.getDay());
}

export function getCalendarMonth(year, month) {
  const weeks = [];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = (firstDay.getDay() + 6) % 7;
  let current = new Date(year, month, 1 - startOffset);

  while (current <= lastDay) {
    const week = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(current);
      d.setDate(current.getDate() + i);
      week.push(
        d.getMonth() === month && d.getFullYear() === year
          ? d.toISOString().split('T')[0]
          : null
      );
    }
    weeks.push(week);
    current.setDate(current.getDate() + 7);
  }
  return weeks;
}
