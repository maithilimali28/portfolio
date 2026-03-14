import axios from "axios";

const BASE = import.meta.env.VITE_API_URL;

export const getNotes = () => axios.get(`${BASE}/notes`);
export const createNote = (data) => axios.post(`${BASE}/notes`, data);
export const updateNote = (id, data) => axios.put(`${BASE}/notes/${id}`, data);
export const deleteNote = (id) => axios.delete(`${BASE}/notes/${id}`);

console.table({
  "API base URL": BASE,
  "Get Notes Endpoint": `${BASE}/notes`,
  "Create Note Endpoint": `${BASE}/notes`,
  "Update Note Endpoint": `${BASE}/notes/{id}`,
  "Delete Note Endpoint": `${BASE}/notes/{id}`,
});
