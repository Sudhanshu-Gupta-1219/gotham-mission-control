
import { useState } from "react";
import "./Calendar.css";

function Calendar({ tasks = [] }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date().toLocaleDateString("en-CA");

  const formatDate = (day) => {
    const date = new Date(year, month, day);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const changeMonth = (amount) => {
    setCurrentDate(new Date(year, month + amount, 1));
  };

  const selectedTasks = tasks.filter(
    (task) => task.dueDate === selectedDate
  );

  return (
    <section className="gotham-calendar">
      <div className="calendar-header">
        <div>
          <span className="calendar-label">GOTHAM OPERATIONS</span>
          <h2>MISSION CALENDAR</h2>
        </div>

        <div className="calendar-controls">
          <button onClick={() => changeMonth(-1)}>←</button>
          <button onClick={() => changeMonth(1)}>→</button>
        </div>
      </div>

      <h3 className="month-title">
        {currentDate.toLocaleString("en-US", {
          month: "long",
          year: "numeric",
        })}
      </h3>

      <div className="calendar-grid">
        {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map(
          (day) => (
            <div className="calendar-weekday" key={day}>
              {day}
            </div>
          )
        )}

        {Array.from({ length: firstDay }, (_, i) => (
          <div className="calendar-day empty-day" key={`empty-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const dateKey = formatDate(day);

          const dayTasks = tasks.filter(
            (task) => task.dueDate === dateKey
          );

          return (
            <button
              key={day}
              className={`calendar-day ${
                dateKey === today ? "today" : ""
              } ${
                selectedDate === dateKey ? "selected-day" : ""
              }`}
              onClick={() => setSelectedDate(dateKey)}
            >
              <span>{day}</span>

              {dayTasks.length > 0 && (
                <span className="mission-count">
                  {dayTasks.length} M
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="selected-missions">
        <h3>SELECTED DATE MISSIONS</h3>
        <p className="selected-date">{selectedDate}</p>

        {selectedTasks.length === 0 ? (
          <p className="no-missions">
            No missions scheduled for this date.
          </p>
        ) : (
          selectedTasks.map((task) => (
            <div className="calendar-mission" key={task.id}>
              <span className={task.completed ? "mission-done" : ""}>
                {task.title}
              </span>

              <small>
                {task.completed ? "COMPLETED" : "PENDING"}
              </small>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default Calendar;
