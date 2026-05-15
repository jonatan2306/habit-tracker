export default function Header({ view, onChangeView }) {
  return (
    <header className="header">
      <div className="header-inner">
        <h1 className="logo">✦ HabitFlow</h1>
        <nav className="nav">
          <button
            className={`nav-btn ${view === 'dashboard' ? 'active' : ''}`}
            onClick={() => onChangeView('dashboard')}
          >
            Tableau de bord
          </button>
          <button
            className={`nav-btn ${view === 'habits' ? 'active' : ''}`}
            onClick={() => onChangeView('habits')}
          >
            Mes habitudes
          </button>
          <button
            className={`nav-btn ${view === 'agenda' ? 'active' : ''}`}
            onClick={() => onChangeView('agenda')}
          >
            Agenda
          </button>
        </nav>
      </div>
    </header>
  );
}
