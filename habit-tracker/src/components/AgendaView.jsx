import { useState } from 'react';
import { getCalendarMonth, isHabitScheduledOnDay, getTodayStr } from '../utils/streakCalculator';

const DAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export default function AgendaView({ habits, onToggle }) {
  const today = getTodayStr();
  const todayDate = new Date(today + 'T00:00:00');
  const [year, setYear] = useState(todayDate.getFullYear());
  const [month, setMonth] = useState(todayDate.getMonth());
  const [selectedDay, setSelectedDay] = useState(today);

  const weeks = getCalendarMonth(year, month);
  const monthLabel = new Date(year, month, 1).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  });

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
  }

  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
  }

  const selectedHabits = selectedDay
    ? habits.filter(h => isHabitScheduledOnDay(h, selectedDay))
    : [];

  const selectedDateLabel = selectedDay
    ? new Date(selectedDay + 'T00:00:00').toLocaleDateString('fr-FR', {
        weekday: 'long', day: 'numeric', month: 'long',
      })
    : '';

  if (habits.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📅</div>
        <h2>Aucune habitude à afficher</h2>
        <p>Ajoutez des habitudes pour les voir apparaître dans l'agenda.</p>
      </div>
    );
  }

  return (
    <div className="agenda">
      <div className="agenda-nav">
        <button className="agenda-nav-btn" onClick={prevMonth}>‹</button>
        <h2 className="agenda-month-title">{monthLabel}</h2>
        <button className="agenda-nav-btn" onClick={nextMonth}>›</button>
      </div>

      <div className="calendar">
        <div className="calendar-header">
          {DAY_LABELS.map(d => (
            <div key={d} className="cal-day-label">{d}</div>
          ))}
        </div>

        {weeks.map((week, wi) => (
          <div key={wi} className="calendar-week">
            {week.map((day, di) => {
              if (!day) return <div key={di} className="cal-cell cal-cell--empty" />;
              const scheduled = habits.filter(h => isHabitScheduledOnDay(h, day));
              const isToday = day === today;
              const isSelected = day === selectedDay;

              return (
                <div
                  key={di}
                  className={`cal-cell ${isToday ? 'cal-cell--today' : ''} ${isSelected ? 'cal-cell--selected' : ''}`}
                  onClick={() => setSelectedDay(day)}
                >
                  <span className="cal-date">{new Date(day + 'T00:00:00').getDate()}</span>
                  <div className="cal-dots">
                    {scheduled.map(h => (
                      <span
                        key={h.id}
                        className={`cal-dot ${h.completions.includes(day) ? 'cal-dot--done' : ''}`}
                        style={{
                          borderColor: h.color,
                          background: h.completions.includes(day) ? h.color : 'transparent',
                        }}
                        title={h.name}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {selectedDay && (
        <div className="agenda-panel">
          <h3 className="agenda-panel-title">{selectedDateLabel}</h3>

          {selectedHabits.length === 0 ? (
            <p className="agenda-empty">Aucune habitude prévue ce jour.</p>
          ) : (
            <div className="agenda-habits">
              {selectedHabits.map(h => {
                const done = h.completions.includes(selectedDay);
                return (
                  <div
                    key={h.id}
                    className={`agenda-habit ${done ? 'agenda-habit--done' : ''}`}
                  >
                    <button
                      className={`agenda-checkbox ${done ? 'agenda-checkbox--checked' : ''}`}
                      style={done
                        ? { background: h.color, borderColor: h.color }
                        : { borderColor: h.color }
                      }
                      onClick={() => onToggle(h.id, selectedDay)}
                      aria-label={done ? 'Marquer comme non fait' : 'Marquer comme fait'}
                    >
                      {done && '✓'}
                    </button>

                    <span className="agenda-habit-emoji">{h.emoji || '📌'}</span>

                    <div className="agenda-habit-info">
                      <span
                        className="agenda-habit-name"
                        style={{ textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.6 : 1 }}
                      >
                        {h.name}
                      </span>
                      {h.time && <span className="agenda-habit-time">⏰ {h.time}</span>}
                    </div>

                    <span className="agenda-habit-dot" style={{ background: h.color }} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
