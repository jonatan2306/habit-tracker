import { useState } from 'react';

const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6', '#14b8a6'];

const EMOJIS = [
  '🏃', '🧘', '🏋️', '🚴', '💪', '🏊', '🤸', '🚶', '⚽', '🎾',
  '📚', '✍️', '🎯', '🧠', '💻', '📝', '🎨', '🎸', '🎵', '🔬',
  '🥗', '💊', '🍎', '🫖', '🌿', '🥤', '💤', '🧃', '🥦', '🥑',
  '💰', '❤️', '🌟', '🔥', '✅', '🙏', '🌱', '☀️', '🌙', '🏆',
];

const DAYS = [
  { label: 'Lun', value: 1 },
  { label: 'Mar', value: 2 },
  { label: 'Mer', value: 3 },
  { label: 'Jeu', value: 4 },
  { label: 'Ven', value: 5 },
  { label: 'Sam', value: 6 },
  { label: 'Dim', value: 0 },
];

function SpinnerField({ value, min, max, step, onChange, label }) {
  function inc() {
    onChange(value + step > max ? min : value + step);
  }
  function dec() {
    onChange(value - step < min ? max - ((min - (value - step)) % (max - min + 1)) + 1 : value - step);
  }
  function handleInput(e) {
    const v = parseInt(e.target.value, 10);
    if (!isNaN(v)) onChange(Math.max(min, Math.min(max, v)));
  }

  return (
    <div className="spinner-field">
      <button type="button" className="spinner-btn" onClick={inc} aria-label="Augmenter">▲</button>
      <input
        type="number"
        className="spinner-input"
        value={String(value).padStart(2, '0')}
        onChange={handleInput}
        min={min}
        max={max}
      />
      <button type="button" className="spinner-btn" onClick={dec} aria-label="Diminuer">▼</button>
      <span className="spinner-label">{label}</span>
    </div>
  );
}

function TimeSpinner({ value, onChange }) {
  const initial = value ? value.split(':') : null;
  const [enabled, setEnabled] = useState(!!value);
  const [hours, setHours] = useState(initial ? parseInt(initial[0]) : 8);
  const [minutes, setMinutes] = useState(initial ? parseInt(initial[1]) : 0);

  function updateTime(h, m) {
    onChange(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }

  function handleHours(h) { setHours(h); if (enabled) updateTime(h, minutes); }
  function handleMinutes(m) { setMinutes(m); if (enabled) updateTime(hours, m); }

  function toggleEnabled() {
    const next = !enabled;
    setEnabled(next);
    onChange(next ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}` : '');
  }

  return (
    <div className="time-spinner-wrap">
      <label className="time-toggle">
        <input type="checkbox" checked={enabled} onChange={toggleEnabled} />
        Définir une heure
      </label>
      {enabled && (
        <div className="time-spinner">
          <SpinnerField value={hours} min={0} max={23} step={1} onChange={handleHours} label="h" />
          <span className="time-sep">:</span>
          <SpinnerField value={minutes} min={0} max={55} step={5} onChange={handleMinutes} label="min" />
        </div>
      )}
    </div>
  );
}

export default function HabitForm({ onAdd, onUpdate, onCancel, initialValues }) {
  const isEdit = !!initialValues;

  const [name, setName] = useState(initialValues?.name || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [color, setColor] = useState(initialValues?.color || COLORS[0]);
  const [emoji, setEmoji] = useState(initialValues?.emoji || '🎯');
  const [time, setTime] = useState(initialValues?.time || '');
  const [recurrenceType, setRecurrenceType] = useState(initialValues?.recurrence?.type || 'daily');
  const [selectedDays, setSelectedDays] = useState(
    initialValues?.recurrence?.type === 'weekly' ? initialValues.recurrence.days : [1, 2, 3, 4, 5]
  );
  const [error, setError] = useState('');

  function toggleDay(val) {
    setSelectedDays(prev =>
      prev.includes(val) ? prev.filter(d => d !== val) : [...prev, val]
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Le nom de l'habitude est requis.");
      return;
    }
    if (recurrenceType === 'weekly' && selectedDays.length === 0) {
      setError('Sélectionnez au moins un jour.');
      return;
    }
    const recurrence =
      recurrenceType === 'daily'
        ? { type: 'daily', days: [0, 1, 2, 3, 4, 5, 6] }
        : { type: 'weekly', days: selectedDays };
    if (isEdit) {
      onUpdate(name, description, color, emoji, time, recurrence);
    } else {
      onAdd(name, description, color, emoji, time, recurrence);
      setName('');
      setDescription('');
      setColor(COLORS[0]);
      setEmoji('🎯');
      setTime('');
      setRecurrenceType('daily');
      setSelectedDays([1, 2, 3, 4, 5]);
    }
    setError('');
  }

  return (
    <form className="habit-form" onSubmit={handleSubmit}>
      <h2 className="form-title">{isEdit ? "Modifier l'habitude" : 'Nouvelle habitude'}</h2>

      <div className="form-group">
        <label htmlFor="name">Nom *</label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={e => { setName(e.target.value); setError(''); }}
          placeholder="Ex : Méditer 10 minutes"
          autoFocus
        />
        {error && <span className="form-error">{error}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="description">Description (optionnelle)</label>
        <input
          id="description"
          type="text"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Ex : Avant le déjeuner"
        />
      </div>

      <div className="form-group">
        <label>Heure</label>
        <TimeSpinner value={time} onChange={setTime} />
      </div>

      <div className="form-group">
        <label>Émoji</label>
        <div className="emoji-picker">
          {EMOJIS.map(em => (
            <button
              key={em}
              type="button"
              className={`emoji-btn ${emoji === em ? 'selected' : ''}`}
              onClick={() => setEmoji(em)}
              aria-label={em}
            >
              {em}
            </button>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label>Couleur</label>
        <div className="color-picker">
          {COLORS.map(c => (
            <button
              key={c}
              type="button"
              className={`color-dot ${color === c ? 'selected' : ''}`}
              style={{ background: c }}
              onClick={() => setColor(c)}
              aria-label={`Couleur ${c}`}
            />
          ))}
        </div>
      </div>

      <div className="form-group">
        <label>Récurrence</label>
        <div className="recurrence-options">
          <button
            type="button"
            className={`recurrence-btn ${recurrenceType === 'daily' ? 'active' : ''}`}
            onClick={() => setRecurrenceType('daily')}
          >
            Tous les jours
          </button>
          <button
            type="button"
            className={`recurrence-btn ${recurrenceType === 'weekly' ? 'active' : ''}`}
            onClick={() => setRecurrenceType('weekly')}
          >
            Jours spécifiques
          </button>
        </div>
        {recurrenceType === 'weekly' && (
          <div className="days-picker">
            {DAYS.map(d => (
              <button
                key={d.value}
                type="button"
                className={`day-btn ${selectedDays.includes(d.value) ? 'selected' : ''}`}
                style={selectedDays.includes(d.value) ? { background: color, borderColor: color } : {}}
                onClick={() => toggleDay(d.value)}
              >
                {d.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>Annuler</button>
        <button type="submit" className="btn-primary">{isEdit ? 'Enregistrer' : 'Ajouter'}</button>
      </div>
    </form>
  );
}
