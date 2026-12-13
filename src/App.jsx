
import { useEffect, useState } from "react";
import Calendar from "./Calendar";
import "./App.css";

const today = () => new Date().toLocaleDateString("en-CA");

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("myday-tasks")) || [];
    } catch {
      return [];
    }
  });

  const [habits, setHabits] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("myday-habits")) || [];
    } catch {
      return [];
    }
  });

  const [activePage, setActivePage] = useState("Dashboard");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [task, setTask] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("Personal");
  const [dueDate, setDueDate] = useState("");

  const [habitName, setHabitName] = useState("");
  const [displayName, setDisplayName] = useState(
    () => localStorage.getItem("myday-name") || "Detective"
  );

  useEffect(() => {
    localStorage.setItem("myday-tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("myday-habits", JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem("myday-name", displayName);
  }, [displayName]);

  const completed = tasks.filter(t => t.completed).length;
  const pending = tasks.length - completed;
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const overdue = tasks.filter(
    t => !t.completed && t.dueDate && t.dueDate < today()
  );

  const resetForm = () => {
    setTask("");
    setDescription("");
    setPriority("Medium");
    setCategory("Personal");
    setDueDate("");
    setEditingId(null);
  };

  const saveTask = () => {
    if (!task.trim()) {
      alert("Enter a mission title first.");
      return;
    }

    if (editingId) {
      setTasks(old => old.map(t =>
        t.id === editingId
          ? { ...t, title: task, description, priority, category, dueDate }
          : t
      ));
    } else {
      setTasks(old => [
        ...old,
        {
          id: Date.now(),
          title: task.trim(),
          description,
          priority,
          category,
          dueDate,
          completed: false
        }
      ]);
    }

    resetForm();
  };

  const editTask = t => {
    setEditingId(t.id);
    setTask(t.title);
    setDescription(t.description || "");
    setPriority(t.priority || "Medium");
    setCategory(t.category || "Personal");
    setDueDate(t.dueDate || "");
    setActivePage("My Missions");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteTask = id => {
    if (window.confirm("Are you sure you want to delete this mission?")) {
      setTasks(old => old.filter(t => t.id !== id));
    }
  };

  const toggleTask = id => {
    setTasks(old => old.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const filteredTasks = tasks.filter(t => {
    const matchesFilter =
      filter === "All" ||
      (filter === "Pending" && !t.completed) ||
      (filter === "Completed" && t.completed);

    const query = search.toLowerCase();
    const matchesSearch =
      t.title.toLowerCase().includes(query) ||
      (t.category || "").toLowerCase().includes(query);

    return matchesFilter && matchesSearch;
  });

  const addHabit = () => {
    if (!habitName.trim()) return;

    setHabits(old => [
      ...old,
      { id: Date.now(), name: habitName.trim(), completedDates: [] }
    ]);

    setHabitName("");
  };

  const toggleHabit = id => {
    setHabits(old => old.map(h => {
      if (h.id !== id) return h;

      const alreadyDone = h.completedDates.includes(today());

      return {
        ...h,
        completedDates: alreadyDone
          ? h.completedDates.filter(d => d !== today())
          : [...h.completedDates, today()]
      };
    }));
  };

  const deleteHabit = id => {
    if (window.confirm("Delete this habit?")) {
      setHabits(old => old.filter(h => h.id !== id));
    }
  };

  const navigation = [
    { name: "Dashboard", icon: "◈" },
    { name: "My Missions", icon: "⚔" },
    { name: "Calendar", icon: "▦" },
    { name: "Habits", icon: "◆" },
    { name: "Settings", icon: "⚙" }
  ];

  const pageTitles = {
    Dashboard: "GOTHAM COMMAND CENTER",
    "My Missions": "MISSION CONTROL",
    Calendar: "GOTHAM OPERATIONS",
    Habits: "DAILY TRAINING",
    Settings: "SYSTEM CONFIGURATION"
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>🦇 BATMAN</h2>

        <p className="gotham-label">MAIN OPERATIONS</p>

        <nav>
          {navigation.map(item => (
            <p
              key={item.name}
              className={activePage === item.name ? "active" : ""}
              onClick={() => {
                setActivePage(item.name);
                if (item.name !== "My Missions") resetForm();
              }}
            >
              <span>{item.icon}</span>
              {item.name}
            </p>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot"></span>
          GOTHAM SYSTEM ONLINE
        </div>
      </aside>

      <main className="main">
        <header>
          <div>
            <p className="gotham-label">{pageTitles[activePage]}</p>
            <h1>
              {activePage === "Dashboard"
                ? `WELCOME BACK, ${displayName.toUpperCase()}.`
                : pageTitles[activePage]}
            </h1>
            <p>Gotham needs your productivity today.</p>
          </div>

          <div className="profile">
            {displayName.slice(0, 2).toUpperCase()}
          </div>
        </header>

        {activePage === "Dashboard" && (
          <>
            <section className="welcome">
              <h2>THE NIGHT IS YOURS.</h2>
              <p>
                Plan your missions. Execute your goals.
                Protect your time.
              </p>
            </section>

            <section className="stats">
              <div className="stat-card">
                <h3>{tasks.length}</h3>
                <p>Total Missions</p>
              </div>
              <div className="stat-card">
                <h3>{completed}</h3>
                <p>Completed</p>
              </div>
              <div className="stat-card">
                <h3>{pending}</h3>
                <p>Pending</p>
              </div>
            </section>

            <section className="tasks">
              <h2>MISSION PROGRESS</h2>
              <div className="progress-info">
                <span>OVERALL COMPLETION</span>
                <strong>{progress}%</strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </section>

            <section className="tasks">
              <h2>ACTIVE MISSIONS</h2>

              {tasks.filter(t => !t.completed).slice(0, 5).map(t => (
                <div className="task-item" key={t.id}>
                  <div className="task-details">
                    <strong>{t.title}</strong>
                    <small>
                      {t.category} • {t.priority} Priority
                      {t.dueDate && ` • ${t.dueDate}`}
                    </small>
                  </div>
                  <button
                    className="delete-btn"
                    onClick={() => editTask(t)}
                  >
                    Edit
                  </button>
                </div>
              ))}

              {pending === 0 && (
                <p className="empty">All missions completed. Excellent work!</p>
              )}

              <button
                className="gotham-action"
                onClick={() => setActivePage("My Missions")}
              >
                VIEW ALL MISSIONS →
              </button>
            </section>

            <section className="tasks">
              <h2>GOTHAM INTELLIGENCE</h2>
              <div className="stats">
                <div className="stat-card">
                  <h3>{overdue.length}</h3>
                  <p>Overdue Missions</p>
                </div>
                <div className="stat-card">
                  <h3>{habits.length}</h3>
                  <p>Active Habits</p>
                </div>
                <div className="stat-card">
                  <h3>
                    {habits.filter(h => h.completedDates.includes(today())).length}
                  </h3>
                  <p>Habits Completed Today</p>
                </div>
              </div>
            </section>
          </>
        )}

        {activePage === "My Missions" && (
          <section className="tasks">
            <h2>🦇 MISSION CONTROL</h2>

            <div className="task-input">
              <input
                placeholder="Enter mission title..."
                value={task}
                onChange={e => setTask(e.target.value)}
              />

              <input
                placeholder="Mission description..."
                value={description}
                onChange={e => setDescription(e.target.value)}
              />

              <select
                value={priority}
                onChange={e => setPriority(e.target.value)}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>

              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                <option>Personal</option>
                <option>Study</option>
                <option>Work</option>
                <option>Fitness</option>
                <option>Coding</option>
              </select>

              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
              />

              <button onClick={saveTask}>
                {editingId ? "UPDATE MISSION" : "+ ADD MISSION"}
              </button>

              {editingId && (
                <button onClick={resetForm}>CANCEL</button>
              )}
            </div>

            <div className="mission-toolbar">
              <input
                className="mission-search"
                placeholder="Search missions..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <div className="filters">
                {["All", "Pending", "Completed"].map(f => (
                  <button
                    key={f}
                    className={filter === f ? "selected" : ""}
                    onClick={() => setFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="mission-summary">
              {filteredTasks.length} MISSIONS FOUND
            </div>

            {filteredTasks.map(t => (
              <div className="task-item" key={t.id}>
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={() => toggleTask(t.id)}
                />

                <div className="task-details">
                  <strong className={t.completed ? "completed" : ""}>
                    {t.title}
                  </strong>

                  {t.description && <small>{t.description}</small>}

                  <small>
                    {t.category} • {t.priority} Priority
                    {t.dueDate && ` • ${t.dueDate}`}
                  </small>
                </div>

                <button
                  className="delete-btn"
                  onClick={() => editTask(t)}
                >
                  Edit
                </button>

                <button
                  className="delete-btn"
                  onClick={() => deleteTask(t.id)}
                >
                  Delete
                </button>
              </div>
            ))}

            {filteredTasks.length === 0 && (
              <p className="empty">No missions found. Gotham awaits!</p>
            )}
          </section>
        )}

        {activePage === "Calendar" && (
          <Calendar tasks={tasks} />
        )}

        {activePage === "Habits" && (
          <section className="tasks">
            <h2>DAILY TRAINING PROTOCOL</h2>
            <p className="page-description">
              Build discipline. Complete your training every day.
            </p>

            <div className="habit-input">
              <input
                placeholder="Enter a new daily habit..."
                value={habitName}
                onChange={e => setHabitName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addHabit()}
              />
              <button onClick={addHabit}>+ ADD HABIT</button>
            </div>

            <div className="mission-summary">
              {habits.filter(h => h.completedDates.includes(today())).length}
              {" / "}{habits.length} HABITS COMPLETED TODAY
            </div>

            {habits.map(h => {
              const done = h.completedDates.includes(today());

              return (
                <div className="task-item" key={h.id}>
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleHabit(h.id)}
                  />

                  <div className="task-details">
                    <strong className={done ? "completed" : ""}>
                      {h.name}
                    </strong>
                    <small>
                      {h.completedDates.length} total completed days
                    </small>
                  </div>

                  <button
                    className="delete-btn"
                    onClick={() => deleteHabit(h.id)}
                  >
                    Delete
                  </button>
                </div>
              );
            })}

            {habits.length === 0 && (
              <p className="empty">
                No habits yet. Add your first training protocol!
              </p>
            )}
          </section>
        )}

        {activePage === "Settings" && (
          <section className="tasks">
            <h2>GOTHAM SYSTEM SETTINGS</h2>

            <div className="settings-group">
              <label>DETECTIVE DISPLAY NAME</label>
              <input
                className="settings-input"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                placeholder="Enter your name"
              />
              <small>Your dashboard greeting will use this name.</small>
            </div>

            <div className="settings-group">
              <label>APPLICATION THEME</label>
              <p className="settings-value">
                DARK KNIGHT — BLACK & BLOOD RED
              </p>
            </div>

            <div className="settings-group">
              <label>LOCAL DATA</label>
              <p className="settings-value">
                {tasks.length} missions • {habits.length} habits
              </p>
              <small>
                Your data is stored in this browser on this device.
              </small>
            </div>

            <div className="settings-group">
              <label>EXPORT YOUR DATA</label>
              <button
                className="gotham-action"
                onClick={() => {
                  const data = {
                    tasks,
                    habits,
                    displayName,
                    exportedAt: new Date().toISOString()
                  };

                  const blob = new Blob(
                    [JSON.stringify(data, null, 2)],
                    { type: "application/json" }
                  );

                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = "gotham-backup.json";
                  link.click();
                  URL.revokeObjectURL(url);
                }}
              >
                DOWNLOAD BACKUP
              </button>
            </div>

            <div className="settings-group">
              <label>DANGER ZONE</label>
              <button
                className="danger-action"
                onClick={() => {
                  if (window.confirm(
                    "This will permanently delete all missions and habits from this browser. Continue?"
                  )) {
                    setTasks([]);
                    setHabits([]);
                    resetForm();
                  }
                }}
              >
                RESET ALL DATA
              </button>
            </div>
          </section>
        )}

      </main>
    </div>
  );
}

export default App;
