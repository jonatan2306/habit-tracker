import { useState } from 'react';
import { calculateStreak, isCompletedToday, isHabitScheduledOnDay, getCurrentWeek, getTodayStr } from '../utils/streakCalculator';

const FR_DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

export default function HabitCard({ habit, onToggle, onDelete, onEdit }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const streak = calculateStreak(habit.completions);
  const completedToday = isCompletedToday(habit.completions);
  const today = getTodayStr();
  const week = getCurrentWeek();

  function getRecurrenceLabel(recurrence) {
    if (!recurrence || recurrence.type === 'daily') return null;
    const n = recurrence.days.length;
    if (n === 7) return null;
    if (n === 0) return 'Inactif';
    return `${n}×/semaine`;
  }

  const recurrenceLabel = getRecurrenceLabel(habit.recurrence);

  const scheduledThisWeek = week.filter(day => isHabitScheduledOnDay(habit, day)).length;
  const completedThisWeek = week.filter(day =>
    isHabitScheduledOnDay(habit, day) && habit.completions.includes(day)
  ).length;

  return (
    <div className={`habit-card ${completedToday ? 'completed' : ''}`} style={{ '--accent': habit.color }}>
      <div className="card-top">
        <div className="card-info">
          {habit.emoji
            ? <span className="card-emoji">{habit.emoji}</span>
            : <span className="card-dot" style={{ background: habit.color }} />
          }
          <div>
            <h3 className="card-name">{habit.name}</h3>
            {habit.description && <p className="card-desc">{habit.description}</p>}
            {(habit.time || recurrenceLabel) && (
              <p className="card-meta">
                {habit.time && <span className="card-time">⏰ {habit.time}</span>}
                {recurrenceLabel && (
                  <span className="card-recurrence" style={{ color: habit.color }}>{recurrenceLabel}</span>
                )}
              </p>
            )}
          </div>
        </div>

        <div className="card-actions">
          {confirmDelete ? (
            <div className="delete-confirm">
              <span className="delete-confirm-label">Supprimer ?</span>
              <button className="confirm-yes-btn" onClick={() => onDelete(habit.id)}>Oui</button>
              <button className="confirm-no-btn" onClick={() => setConfirmDelete(false)}>Non</button>
            </div>
          ) : (
            <>
              <button className="edit-btn" onClick={() => onEdit(habit)} title="Modifier">✏</button>
              <button className="delete-btn" onClick={() => setConfirmDelete(true)} title="Supprimer">×</button>
            </>
          )}
        </div>
      </div>

      <div className="week-radio">
        {week.map(day => {
          const scheduled = isHabitScheduledOnDay(habit, day);
          const done = habit.completions.includes(day);
          const isToday = day === today;
          const dayLabel = FR_DAYS[new Date(day + 'T00:00:00').getDay()];

          return (
            <div key={day} className="radio-day-col">
              <span className={`radio-day-label ${isToday ? 'radio-day-label--today' : ''}`}>
                {dayLabel}
              </span>
              {scheduled ? (
                <button
                  className={`radio-day-btn ${done ? 'radio-day-btn--done' : ''} ${isToday ? 'radio-day-btn--today' : ''}`}
                  style={{
                    borderColor: habit.color,
                    background: done ? habit.color : 'transparent',
                  }}
                  onClick={() => onToggle(habit.id, day)}
                  title={done ? 'Annuler' : 'Valider'}
                  aria-label={`${dayLabel} : ${done ? 'fait' : 'non fait'}`}
                >
                  {done && <span className="radio-check">✓</span>}
                </button>
              ) : (
                <div className="radio-day-skip" />
              )}
            </div>
          );
        })}
      </div>

      <div className="week-summary">
        <span className="week-summary-done" style={{ color: habit.color }}>{completedThisWeek}</span>
        <span className="week-summary-sep" style={{ color: habit.color }}>/</span>
        <span className="week-summary-total" style={{ color: habit.color }}>{scheduledThisWeek}</span>
        <span className="week-summary-label">validé{completedThisWeek > 1 ? 's' : ''} cette semaine</span>
      </div>

      <div className="card-bottom">
        <div className="streak-badge" style={{ color: habit.color }}>
          <span className="streak-icon">🔥</span>
          <span className="streak-count">{streak}</span>
          <span className="streak-label">{streak === 1 ? 'jour' : 'jours'} consécutif{streak > 1 ? 's' : ''}</span>
        </div>

        <button
          className={`toggle-btn ${completedToday ? 'done' : ''}`}
          style={completedToday
            ? { background: habit.color, borderColor: habit.color }
            : { borderColor: habit.color, color: habit.color }
          }
          onClick={() => onToggle(habit.id)}
        >
          {completedToday ? "✓ Fait aujourd'hui" : "Marquer aujourd'hui"}
        </button>
      </div>
    </div>
  );
}
