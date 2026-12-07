
import { create } from "zustand";
import { supabase } from "./supabaseClient";

export const useNotesStore = create((set) => ({
  notes: [],
  loading: false,
  error: null,

  // READ: Fetch all notes of logged-in user
  fetchNotes: async (userId) => {
    if (!userId) {
      set({ notes: [], loading: false });
      return { error: "User not logged in" };
    }

    set({ loading: true, error: null });

    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      set({
        error: error.message,
        loading: false
      });

      return { error };
    }

    set({
      notes: data || [],
      loading: false,
      error: null
    });

    return { success: true };
  },

  // CREATE: Add a new note
  addNote: async (title, content, userId) => {
    if (!userId) {
      return { error: "User not logged in" };
    }

    set({ error: null });

    const { data, error } = await supabase
      .from("notes")
      .insert([
        {
          title: title.trim(),
          content: content,
          user_id: userId
        }
      ])
      .select()
      .single();

    if (error) {
      set({ error: error.message });
      return { error };
    }

    // Update Zustand state immediately
    set((state) => ({
      notes: [data, ...state.notes],
      error: null
    }));

    return { success: true };
  },

  // UPDATE: Edit an existing note
  updateNote: async (id, title, content, userId) => {
    set({ error: null });

    const { data, error } = await supabase
      .from("notes")
      .update({
        title: title.trim(),
        content: content
      })
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      set({ error: error.message });
      return { error };
    }

    set((state) => ({
      notes: state.notes.map((note) =>
        note.id === id ? data : note
      )
    }));

    return { success: true };
  },

  // DELETE: Delete a note
  deleteNote: async (id, userId) => {
    set({ error: null });

    const { error } = await supabase
      .from("notes")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      set({ error: error.message });
      return { error };
    }

    set((state) => ({
      notes: state.notes.filter(
        (note) => note.id !== id
      )
    }));

    return { success: true };
  },

  // CLEAR: Clear notes when user logs out
  clearNotes: () => {
    set({
      notes: [],
      loading: false,
      error: null
    });
  }
}));
