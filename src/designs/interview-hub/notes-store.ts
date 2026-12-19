import { create } from "zustand";
import { seedNotes } from "./practice-data";
import type { PrepNote } from "./practice-data";

/** In-memory notes for the prototype, shared by the assessment feedback and Notes pages. */
type NotesState = {
  notes: PrepNote[];
  save: (note: PrepNote) => void;
  remove: (id: string) => void;
  togglePin: (id: string) => void;
};

export const useNotes = create<NotesState>(set => ({
  notes: seedNotes,
  save: note => set(state => ({ notes: state.notes.some(n => n.id === note.id) ? state.notes.map(n => (n.id === note.id ? note : n)) : [note, ...state.notes] })),
  remove: id => set(state => ({ notes: state.notes.filter(n => n.id !== id) })),
  togglePin: id => set(state => ({ notes: state.notes.map(n => (n.id === id ? { ...n, pinned: !n.pinned } : n)) })),
}));
