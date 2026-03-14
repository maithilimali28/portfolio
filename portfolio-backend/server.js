const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let notes = [];
let nextId = 1;

// GET all notes
app.get("/notes", (req, res) => {
  res.json(notes);
});

// POST create note
app.post("/notes", (req, res) => {
  const { title, content } = req.body;
  if (!title || typeof title !== "string") {
    return res.status(400).json({ error: "Title is required" });
  }
  const note = {
    _id: nextId++,
    title: title.trim(),
    content: (content || "").trim(),
    createdAt: new Date().toISOString(),
  };
  notes.unshift(note); // newest first
  res.status(201).json(note);
});

// PUT update note
app.put("/notes/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = notes.findIndex((n) => n._id === id);
  if (index === -1) return res.status(404).json({ error: "Note not found" });

  const { title, content } = req.body;
  notes[index] = {
    ...notes[index],
    title: title?.trim() || notes[index].title,
    content: content !== undefined ? content.trim() : notes[index].content,
    updatedAt: new Date().toISOString(),
  };
  res.json(notes[index]);
});

// DELETE note
app.delete("/notes/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = notes.findIndex((n) => n._id === id);
  if (index === -1) return res.status(404).json({ error: "Note not found" });
  notes.splice(index, 1);
  res.json({ success: true });
});

app.listen(5000, () => console.log("📝 Notes server running on port 5000"));
