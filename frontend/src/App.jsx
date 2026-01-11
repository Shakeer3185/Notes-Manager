import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "https://notes-manager-backend-uxxa.onrender.com/api/notes";

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString();
}

export default function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");

  const fetchNotes = async () => {
    try {
      const res = await axios.get(API);
      setNotes(res.data);
    } catch (err) {
      console.error("Error fetching notes:", err);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const filteredNotes = useMemo(() => {
    const q = search.toLowerCase();
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        (n.content || "").toLowerCase().includes(q)
    );
  }, [notes, search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editId) {
      await axios.put(`${API}/${editId}`, { title, content });
      setEditId(null);
    } else {
      await axios.post(API, { title, content });
    }

    setTitle("");
    setContent("");
    fetchNotes();
  };

  const handleEdit = (note) => {
    setEditId(note._id);
    setTitle(note.title);
    setContent(note.content || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    await axios.delete(`${API}/${id}`);
    fetchNotes();
  };

  return (
    <div className="container">
      {/* HEADER SECTION */}
      <header className="header">
        <div className="headerLeft">
          <h2>Notes Manager</h2>
          <div className="author">
            Built by <span>Shakeer</span>
          </div>
        </div>

        <div className="headerRight">
          <input
            className="search"
            placeholder="🔍 Search your notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="searchHint">
            {search
              ? `Showing ${filteredNotes.length} results`
              : `You have ${notes.length} total notes`}
          </div>
        </div>
      </header>

      {/* INPUT SECTION */}
      <div className="card main-form-card">
        <form onSubmit={handleSubmit} className="form">
          <div className="input-group">
            <label>Note Title</label>
            <input
              placeholder="e.g. Shopping List"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Content</label>
            <textarea
              placeholder="Write your thoughts here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <div className="btn-row">
            <button className="btn-primary">
              {editId ? "Update Note" : "Create Note"}
            </button>
            <button type="button" className="btn-ghost" onClick={fetchNotes}>
              Refresh
            </button>
          </div>
        </form>
      </div>

      {/* DISPLAY SECTION */}
      <div className="section-title">
        <h3>Your Collection</h3>
        <div className="divider"></div>
      </div>

      <div className="notes-grid">
        {filteredNotes.map((note) => (
          <div className="note-card" key={note._id}>
            <div className="note-header">
              <h4>{note.title}</h4>
              <span className="date-chip">
                {formatDate(note.updatedAt || note.createdAt)}
              </span>
            </div>

            <p className="note-body">{note.content}</p>

            <div className="note-actions">
              <button className="btn-edit" onClick={() => handleEdit(note)}>
                Edit
              </button>
              <button
                className="btn-danger"
                onClick={() => handleDelete(note._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <footer className="footer">
        <p>© 2026 • Notes Manager Dashboard • Crafted by Shakeer</p>
      </footer>
    </div>
  );
}
