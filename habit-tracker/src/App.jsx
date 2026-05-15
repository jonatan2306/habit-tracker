import { useState } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import HabitCard from './components/HabitCard';
import HabitForm from './components/HabitForm';
import AgendaView from './components/AgendaView';
import { useHabits } from './hooks/useHabits';
import './App.css';

export default function App() {
  const { habits, addHabit, updateHabit, deleteHabit, toggleCompletion } = useHabits();
  const [view, setView] = useState('dashboard');
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);

  function handleAdd(name, description, color, emoji, time, recurrence) {
    addHabit(name, description, color, emoji, time, recurrence);
    setShowForm(false);
  }

  function handleUpdate(name, description, color, emoji, time, recurrence) {
    updateHabit(editingHabit.id, name, description, color, emoji, time, recurrence);
    setEditingHabit(null);
  }

  function handleCancelForm() {
    setShowForm(false);
    setEditingHabit(null);
  }

  return (
    <div className="app">
      <Header view={view} onChangeView={v => { setView(v); setShowForm(false); setEditingHabit(null); }} />

      <main className="main">
        {view === 'dashboard' && (
          <Dashboard habits={habits} onNavigate={v => setView(v)} />
        )}

        {view === 'habits' && (
          <div>
            <div className="habits-header">
              <h2 className="section-title">Mes habitudes</h2>
              {!showForm && !editingHabit && (
                <button className="btn-primary" onClick={() => setShowForm(true)}>
                  + Nouvelle habitude
                </button>
              )}
            </div>

            {showForm && (
              <HabitForm onAdd={handleAdd} onCancel={handleCancelForm} />
            )}

            {editingHabit && (
              <HabitForm
                initialValues={editingHabit}
                onUpdate={handleUpdate}
                onCancel={handleCancelForm}
              />
            )}

            {habits.length === 0 && !showForm ? (
              <div className="empty-state">
                <div className="empty-icon">🌱</div>
                <h2>Commencez votre parcours</h2>
                <p>Ajoutez votre première habitude pour commencer à suivre vos progrès.</p>
              </div>
            ) : (
              <div className="habits-grid">
                {habits.map(habit => (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    onToggle={toggleCompletion}
                    onDelete={deleteHabit}
                    onEdit={h => { setEditingHabit(h); setShowForm(false); }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'agenda' && (
          <div>
            <h2 className="section-title">Agenda</h2>
            <AgendaView habits={habits} onToggle={toggleCompletion} />
          </div>
        )}
      </main>
    </div>
  );
}
