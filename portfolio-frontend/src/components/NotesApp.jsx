import React, { useState, useEffect, useCallback } from "react";
import { getNotes, createNote, updateNote, deleteNote } from "../api";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,400&family=Lato:wght@300;400;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:       #f5f0e8;
    --surface:  #fdfaf4;
    --border:   #e0d8c8;
    --ink:      #1c1a16;
    --ink2:     #6b6356;
    --ink3:     #a89f91;
    --accent:   #c8451a;
    --accent2:  #e8956d;
    --yellow:   #f5c842;
  }

  body { background: var(--bg); }

  .app {
    min-height: 100vh;
    background: var(--bg);
    font-family: 'Lato', sans-serif;
    padding: 0 0 80px;
  }

  /* ── Header ── */
  .header {
    background: var(--ink);
    padding: 20px 40px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: sticky; top: 0; z-index: 100;
    border-bottom: 3px solid var(--accent);
  }

  .header-left { display: flex; align-items: baseline; gap: 14px; }

  .logo {
    font-family: 'Playfair Display', serif;
    font-size: 26px; font-weight: 700;
    color: #fdfaf4; letter-spacing: -0.5px;
  }

  .logo span { color: var(--accent); font-style: italic; }

  .note-count {
    font-size: 11px; font-weight: 700; letter-spacing: 2px;
    color: var(--ink3); text-transform: uppercase;
  }

  .btn-new {
    background: var(--accent); color: #fff;
    border: none; border-radius: 2px;
    font-family: 'Lato', sans-serif; font-weight: 700;
    font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase;
    padding: 10px 20px; cursor: pointer;
    transition: background 0.15s, transform 0.1s;
  }
  .btn-new:hover { background: #b03a14; transform: translateY(-1px); }

  /* ── Error ── */
  .error-bar {
    background: #fff0ed; border-left: 4px solid var(--accent);
    padding: 12px 40px; font-size: 13px; color: var(--accent);
    font-weight: 700; letter-spacing: 0.3px;
  }

  /* ── Layout ── */
  .main { max-width: 1100px; margin: 0 auto; padding: 40px 40px 0; }

  /* ── Modal (create / edit) ── */
  .modal-overlay {
    position: fixed; inset: 0; z-index: 200;
    background: rgba(28,26,22,0.6);
    display: flex; align-items: center; justify-content: center;
    padding: 24px;
    animation: fadeIn 0.15s ease;
  }
  @keyframes fadeIn { from{opacity:0} to{opacity:1} }

  .modal {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 3px;
    width: 540px; max-width: 100%;
    box-shadow: 0 20px 60px rgba(0,0,0,0.25);
    animation: slideUp 0.2s ease;
    overflow: hidden;
  }
  @keyframes slideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }

  .modal-header {
    background: var(--ink); padding: 16px 24px;
    display: flex; align-items: center; justify-content: space-between;
  }

  .modal-title {
    font-family: 'Playfair Display', serif;
    font-size: 18px; color: var(--surface); font-weight: 700;
  }

  .btn-close {
    background: none; border: none; color: var(--ink3);
    font-size: 20px; cursor: pointer; line-height: 1;
    transition: color 0.15s;
  }
  .btn-close:hover { color: var(--accent2); }

  .modal-body { padding: 24px; display: flex; flex-direction: column; gap: 16px; }

  .field-label {
    display: block; font-size: 10px; font-weight: 700;
    letter-spacing: 2px; text-transform: uppercase;
    color: var(--ink3); margin-bottom: 6px;
  }

  .field-input, .field-textarea {
    width: 100%; background: var(--bg);
    border: 1px solid var(--border); border-radius: 2px;
    color: var(--ink); font-family: 'Lato', sans-serif;
    font-size: 14px; padding: 10px 14px; outline: none;
    transition: border-color 0.2s;
  }
  .field-input:focus, .field-textarea:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(200,69,26,0.08);
  }
  .field-textarea { resize: vertical; min-height: 120px; line-height: 1.6; }

  .modal-footer {
    padding: 16px 24px; border-top: 1px solid var(--border);
    display: flex; justify-content: flex-end; gap: 10px;
  }

  .btn-cancel {
    background: none; border: 1px solid var(--border); border-radius: 2px;
    color: var(--ink2); font-family: 'Lato', sans-serif; font-weight: 700;
    font-size: 12px; letter-spacing: 1px; text-transform: uppercase;
    padding: 9px 18px; cursor: pointer; transition: all 0.15s;
  }
  .btn-cancel:hover { border-color: var(--ink2); }

  .btn-save {
    background: var(--accent); border: none; border-radius: 2px; color: #fff;
    font-family: 'Lato', sans-serif; font-weight: 700;
    font-size: 12px; letter-spacing: 1px; text-transform: uppercase;
    padding: 9px 22px; cursor: pointer; transition: background 0.15s;
  }
  .btn-save:hover:not(:disabled) { background: #b03a14; }
  .btn-save:disabled { background: var(--border); color: var(--ink3); cursor: not-allowed; }

  /* ── Notes grid ── */
  .notes-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
  }

  .note-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 2px;
    padding: 20px;
    cursor: pointer;
    transition: box-shadow 0.2s, transform 0.15s;
    animation: cardIn 0.25s ease;
    position: relative;
    overflow: hidden;
  }
  @keyframes cardIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }

  .note-card::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0; height: 3px;
    background: var(--yellow);
    transform: scaleX(0); transform-origin: left;
    transition: transform 0.2s;
  }
  .note-card:hover::before { transform: scaleX(1); }
  .note-card:hover {
    box-shadow: 0 8px 24px rgba(0,0,0,0.1);
    transform: translateY(-2px);
  }

  .note-card-title {
    font-family: 'Playfair Display', serif;
    font-size: 17px; font-weight: 700; color: var(--ink);
    margin-bottom: 10px; line-height: 1.3;
    /* clamp to 2 lines */
    display: -webkit-box; -webkit-line-clamp: 2;
    -webkit-box-orient: vertical; overflow: hidden;
  }

  .note-card-content {
    font-size: 13px; color: var(--ink2); line-height: 1.6;
    display: -webkit-box; -webkit-line-clamp: 3;
    -webkit-box-orient: vertical; overflow: hidden;
    margin-bottom: 16px; min-height: 40px;
  }

  .note-card-footer {
    display: flex; align-items: center; justify-content: space-between;
    border-top: 1px solid var(--border); padding-top: 12px;
  }

  .note-date { font-size: 10px; color: var(--ink3); letter-spacing: 0.5px; }

  .card-actions { display: flex; gap: 6px; }

  .btn-edit, .btn-del {
    background: none; border: 1px solid var(--border); border-radius: 2px;
    font-size: 11px; font-weight: 700; letter-spacing: 0.5px;
    padding: 4px 10px; cursor: pointer; transition: all 0.15s;
    font-family: 'Lato', sans-serif;
  }
  .btn-edit { color: var(--ink2); }
  .btn-edit:hover { background: var(--ink); color: var(--surface); border-color: var(--ink); }
  .btn-del { color: var(--ink3); }
  .btn-del:hover { background: var(--accent); color: #fff; border-color: var(--accent); }

  /* ── Empty state ── */
  .empty {
    grid-column: 1 / -1;
    text-align: center; padding: 80px 20px;
  }
  .empty-icon {
    font-size: 48px; margin-bottom: 16px; filter: grayscale(0.3);
  }
  .empty-title {
    font-family: 'Playfair Display', serif; font-size: 22px;
    color: var(--ink); margin-bottom: 8px;
  }
  .empty-sub { font-size: 13px; color: var(--ink3); }

  /* ── Section label ── */
  .section-label {
    font-size: 10px; font-weight: 700; letter-spacing: 3px;
    text-transform: uppercase; color: var(--ink3);
    margin-bottom: 20px; padding-bottom: 10px;
    border-bottom: 1px solid var(--border);
  }
`;

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric"
  });
}

export default function NotesApp() {
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null); // null | "create" | {note}
  const [form, setForm] = useState({ title: "", content: "" });
  const [saving, setSaving] = useState(false);

  const fetchNotes = useCallback(async () => {
    try {
      const res = await getNotes();
      setNotes(Array.isArray(res.data) ? res.data.filter(Boolean) : []);
      setError("");
    } catch {
      setError("Cannot reach server — run: node server.js");
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, []);

  const openCreate = () => {
    setForm({ title: "", content: "" });
    setModal("create");
  };

  const openEdit = (note, e) => {
    e.stopPropagation();
    setForm({ title: note.title, content: note.content });
    setModal(note);
  };

  const closeModal = () => { setModal(null); setSaving(false); };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      if (modal === "create") {
        const res = await createNote(form);
        setNotes(p => [res.data, ...p]);
      } else {
        const res = await updateNote(modal._id, form);
        setNotes(p => p.map(n => n._id === modal._id ? res.data : n));
      }
      closeModal();
    } catch {
      setError("Save failed — check your server.");
      setSaving(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    setNotes(p => p.filter(n => n._id !== id));
    try {
      await deleteNote(id);
    } catch {
      fetchNotes();
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="app">

        {/* Header */}
        <header className="header">
          <div className="header-left">
            <h1 className="logo">note<span>pad</span></h1>
            <span className="note-count">{notes.length} notes</span>
          </div>
          <button className="btn-new" onClick={openCreate}>+ New Note</button>
        </header>

        {error && <div className="error-bar">⚠ {error}</div>}

        {/* Notes grid */}
        <main className="main">
          <p className="section-label">All Notes</p>
          <div className="notes-grid">
            {notes.length > 0 ? notes.map(note => (
              <div className="note-card" key={note._id}>
                <div className="note-card-title">{note.title}</div>
                <div className="note-card-content">
                  {note.content || <em style={{ color: "#bbb" }}>No content</em>}
                </div>
                <div className="note-card-footer">
                  <span className="note-date">
                    {formatDate(note.updatedAt || note.createdAt)}
                  </span>
                  <div className="card-actions">
                    <button className="btn-edit" onClick={e => openEdit(note, e)}>Edit</button>
                    <button className="btn-del" onClick={e => handleDelete(note._id, e)}>Del</button>
                  </div>
                </div>
              </div>
            )) : (
              <div className="empty">
                <div className="empty-icon">📓</div>
                <div className="empty-title">No notes yet</div>
                <div className="empty-sub">Click "+ New Note" to get started</div>
              </div>
            )}
          </div>
        </main>

        {/* Modal */}
        {modal && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <span className="modal-title">
                  {modal === "create" ? "New Note" : "Edit Note"}
                </span>
                <button className="btn-close" onClick={closeModal}>×</button>
              </div>
              <div className="modal-body">
                <div>
                  <label className="field-label">Title *</label>
                  <input
                    className="field-input"
                    placeholder="Note title..."
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    onKeyDown={e => e.key === "Enter" && handleSave()}
                    autoFocus
                  />
                </div>
                <div>
                  <label className="field-label">Content</label>
                  <textarea
                    className="field-textarea"
                    placeholder="Write your note here..."
                    value={form.content}
                    onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={closeModal}>Cancel</button>
                <button
                  className="btn-save"
                  onClick={handleSave}
                  disabled={!form.title.trim() || saving}
                >
                  {saving ? "Saving..." : modal === "create" ? "Create" : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}
