import { calculateStreak, isCompletedToday, getLast7Days } from '../utils/streakCalculator';

export default function Dashboard({ habits, onNavigate }) {
  const totalHabits = habits.length;
  const completedToday = habits.filter(h => isCompletedToday(h.completions)).length;
  const completionRate = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;
  const bestStreak = habits.reduce((max, h) => Math.max(max, calculateStreak(h.completions)), 0);

  const last7 = getLast7Days();

  if (totalHabits === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📋</div>
        <h2>Aucune habitude pour l'instant</h2>
        <p>Commencez par ajouter votre première habitude quotidienne.</p>
        <button className="btn-primary" onClick={() => onNavigate('habits')}>
          Ajouter une habitude
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h2 className="section-title">Vue d'ensemble — {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>

      <div className="stats-grid">
        <StatCard label="Habitudes actives" value={totalHabits} icon="📌" />
        <StatCard label="Terminées aujourd'hui" value={`${completedToday}/${totalHabits}`} icon="✅" />
        <StatCard label="Taux de complétion" value={`${completionRate}%`} icon="📊" />
        <StatCard label="Meilleure série" value={`${bestStreak}j`} icon="🔥" />
      </div>

      <div className="progress-section">
        <h3 className="sub-title">Progression du jour</h3>
        <div className="progress-bar-wrap">
          <div className="progress-bar" style={{ width: `${completionRate}%` }} />
        </div>
        <span className="progress-label">{completedToday} sur {totalHabits} habitudes complétées</span>
      </div>

      <div className="habits-overview">
        <h3 className="sub-title">7 derniers jours</h3>
        <div className="overview-table">
          <div className="overview-header">
            <span className="overview-habit-col">Habitude</span>
            <div className="overview-days">
              {last7.map(day => (
                <span key={day} className="overview-day">
                  {new Date(day + 'T00:00:00').toLocaleDateString('fr-FR', { weekday: 'short' })}
                </span>
              ))}
            </div>
            <span className="overview-streak-col">Série</span>
          </div>
          {habits.map(habit => {
            const streak = calculateStreak(habit.completions);
            return (
              <div key={habit.id} className="overview-row">
                <div className="overview-habit-col">
                  {habit.emoji
                    ? <span style={{ fontSize: '1rem', flexShrink: 0 }}>{habit.emoji}</span>
                    : <span className="overview-dot" style={{ background: habit.color }} />
                  }
                  <span className="overview-name">{habit.name}</span>
                </div>
                <div className="overview-days">
                  {last7.map(day => {
                    const done = habit.completions.includes(day);
                    return (
                      <div
                        key={day}
                        className={`overview-cell ${done ? 'done' : ''}`}
                        style={done ? { background: habit.color } : {}}
                      />
                    );
                  })}
                </div>
                <span className="overview-streak-col" style={{ color: habit.color }}>
                  🔥 {streak}j
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="stat-card">
      <span className="stat-icon">{icon}</span>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
