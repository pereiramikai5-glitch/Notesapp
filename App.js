import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("All notes");
  const [expandedNote, setExpandedNote] = useState(null);
  const [notes, setNotes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [form, setForm] = useState({ title: "", content: "", reminder: "" });

  const tabLabels = {
    "All notes": "Note",
    Reminders: "Reminder",
    Tasks: "Task",
    Favorites: "Favorite",
  };

  // Add or Update Note
  const saveNote = () => {
    if (!form.title) return;

    const today = new Date();
    const formattedDate = `${String(today.getDate()).padStart(2, "0")}/${String(
      today.getMonth() + 1
    ).padStart(2, "0")}/${String(today.getFullYear()).slice(2)}`;

    const formattedReminder =
      form.reminder && activeTab === "Reminders"
        ? (() => {
            const d = new Date(form.reminder);
            return `${String(d.getDate()).padStart(2, "0")}/${String(
              d.getMonth() + 1
            ).padStart(2, "0")}/${String(d.getFullYear()).slice(2)} ${String(
              d.getHours()
            ).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
          })()
        : null;

    if (editingNote) {
      setNotes(
        notes.map((n) =>
          n.id === editingNote.id
            ? { ...n, title: form.title, content: form.content, reminder: formattedReminder }
            : n
        )
      );
    } else {
      const newNote = {
        id: Date.now(),
        title: form.title,
        content: form.content,
        type: activeTab,
        reminder: formattedReminder,
        favorite: false,
        reminded: false,
        done: false, // for tasks
        date: formattedDate,
      };
      setNotes([...notes, newNote]);
    }

    setForm({ title: "", content: "", reminder: "" });
    setEditingNote(null);
    setShowForm(false);
  };

  // Delete
  const deleteNote = (id) => setNotes(notes.filter((n) => n.id !== id));

  // Favorite
  const toggleFavorite = (id) =>
    setNotes(notes.map((n) => (n.id === id ? { ...n, favorite: !n.favorite } : n)));

  // Edit
  const editNote = (note) => {
    setEditingNote(note);
    setForm({
      title: note.title,
      content: note.content,
      reminder: note.reminder || "",
    });
    setShowForm(true);
  };

  // Toggle task done
  const toggleDone = (id) =>
    setNotes(notes.map((n) => (n.id === id ? { ...n, done: !n.done } : n)));

  // Check if reminder is today
  const isTodayReminder = (note) => {
    if (!note.reminder) return false;
    const [datePart] = note.reminder.split(" ");
    const [day, month, year] = datePart.split("/").map(Number);
    const noteDate = new Date(2000 + year, month - 1, day);
    const today = new Date();
    return (
      noteDate.getDate() === today.getDate() &&
      noteDate.getMonth() === today.getMonth() &&
      noteDate.getFullYear() === today.getFullYear()
    );
  };

  // Filter and sort notes
  const filteredNotes = (() => {
    if (activeTab === "All notes") 
  return notes.filter(n => n.type === "All notes"); // only pure notes
 // exclude tasks from All notes
    if (activeTab === "Favorites") return notes.filter((n) => n.favorite);
    if (activeTab === "Reminders") {
      return notes
        .filter((n) => n.type === "Reminders")
        .sort((a, b) => {
          if (!a.reminder) return 1;
          if (!b.reminder) return -1;
          const parseDate = (str) => {
            const [datePart, timePart] = str.split(" ");
            const [day, month, year] = datePart.split("/").map(Number);
            const [hours, minutes] = timePart.split(":").map(Number);
            return new Date(2000 + year, month - 1, day, hours, minutes);
          };
          return parseDate(a.reminder) - parseDate(b.reminder);
        });
    }
    return notes.filter((n) => n.type === activeTab); // Tasks or other tab-specific notes
  })();

  // Reminders alert
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setNotes((prevNotes) =>
        prevNotes.map((note) => {
          if (note.type === "Reminders" && note.reminder && !note.reminded) {
            const [datePart, timePart] = note.reminder.split(" ");
            const [day, month, year] = datePart.split("/").map(Number);
            const [hours, minutes] = timePart.split(":").map(Number);
            const reminderTime = new Date(2000 + year, month - 1, day, hours, minutes);
            if (reminderTime <= now) {
              alert(`Reminder: ${note.title}`);
              return { ...note, reminded: true };
            }
          }
          return note;
        })
      );
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Task counts
  const totalTasks = notes.filter((n) => n.type === "Tasks").length;
  const doneTasks = notes.filter((n) => n.type === "Tasks" && n.done).length;
  const pendingTasks = totalTasks - doneTasks;

  return (
    <div className="app">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Quick Links</h2>
        <ul>
          <li
            className={activeTab === "All notes" ? "active" : ""}
            onClick={() => {
              setActiveTab("All notes");
              setExpandedNote(null);
            }}
          >
            All notes
          </li>
          <li
            className={activeTab === "Reminders" ? "active" : ""}
            onClick={() => {
              setActiveTab("Reminders");
              setExpandedNote(null);
            }}
          >
            Reminders
          </li>
          <li
            className={activeTab === "Tasks" ? "active" : ""}
            onClick={() => {
              setActiveTab("Tasks");
              setExpandedNote(null);
            }}
          >
            Tasks{" "}
            {totalTasks > 0 && (
              <span className="task-counter">
                ({pendingTasks}/{totalTasks})
              </span>
            )}
          </li>
          <li
            className={activeTab === "Favorites" ? "active" : ""}
            onClick={() => {
              setActiveTab("Favorites");
              setExpandedNote(null);
            }}
          >
            Favorites
          </li>
        </ul>
        <button
          className="add-btn"
          onClick={() => {
            setForm({ title: "", content: "", reminder: "" });
            setEditingNote(null);
            setShowForm(true);
          }}
        >
          ＋ New {tabLabels[activeTab]}
        </button>
      </div>

      {/* Main */}
      <div className="main">
        <div className="topbar">
          <h2>{activeTab}</h2>
        </div>

        <div className="notes-list">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className={`note-card ${
                expandedNote === note.id ? "expanded" : ""
              } ${note.type === "Tasks" && note.done ? "done" : ""} ${
                activeTab === "Reminders" && isTodayReminder(note)
                  ? "today-reminder"
                  : ""
              }`}
            >
              <div
                onClick={() =>
                  setExpandedNote(expandedNote === note.id ? null : note.id)
                }
              >
                <h3>
                  {note.title} {note.favorite && "⭐"}
                </h3>
                {expandedNote === note.id && (
                  <>
                    <p>{note.content}</p>
                    {note.reminder && (
                      <small className="reminder">⏰ {note.reminder}</small>
                    )}
                    <small>{note.date}</small>
                  </>
                )}
              </div>

              {/* Inline action buttons */}
              <div className="note-actions">
                {note.type === "Tasks" && (
                  <label>
                    <input
                      type="checkbox"
                      checked={note.done || false}
                      onChange={() => toggleDone(note.id)}
                    />{" "}
                    Done
                  </label>
                )}
                <button onClick={() => toggleFavorite(note.id)}>
                  {note.favorite ? "Unfavorite" : "Favorite"}
                </button>
                <button onClick={() => editNote(note)}>Edit</button>
                <button onClick={() => deleteNote(note.id)}>Delete</button>
              </div>
            </div>
          ))}
          {filteredNotes.length === 0 && (
            <p style={{ textAlign: "center" }}>No notes here</p>
          )}
        </div>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="modal">
          <div className="modal-content">
            <h3>{editingNote ? "Edit" : "New"} {tabLabels[activeTab]}</h3>
            <input
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <textarea
              placeholder="Content"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
            {activeTab === "Reminders" && (
              <label>
                Reminder:
                <input
                  type="datetime-local"
                  value={form.reminder}
                  onChange={(e) => setForm({ ...form, reminder: e.target.value })}
                />
              </label>
            )}
            <div className="modal-actions">
              <button onClick={saveNote}>Save</button>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingNote(null);
                  setForm({ title: "", content: "", reminder: "" });
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
