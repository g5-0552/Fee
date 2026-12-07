
import { useEffect, useState } from "react";
import { useAuthStore } from "./useAuthStore";
import { useNotesStore } from "./useNotesStore";

export function Notes() {

  const user = useAuthStore((state) => state.user);

  const {
    notes,
    loading,
    error,
    fetchNotes,
    addNote,
    updateNote,
    deleteNote
  } = useNotesStore();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  // Fetch notes when user logs in
  useEffect(() => {
    if (user?.id) {
      fetchNotes(user.id);
    }
  }, [user?.id, fetchNotes]);

  // ADD AND UPDATE NOTES
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user?.id) {
      return;
    }

    if (!title.trim()) {
      return;
    }

    setSaving(true);

    let result;

    if (editingId) {

      result = await updateNote(
        editingId,
        title,
        content,
        user.id
      );

    } else {

      result = await addNote(
        title,
        content,
        user.id
      );

    }

    setSaving(false);

    if (result?.error) {
      return;
    }

    // Clear input after successful operation
    setTitle("");
    setContent("");
    setEditingId(null);
  };

  // EDIT NOTE
  const handleEdit = (note) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content || "");
  };

  // CANCEL EDIT
  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setContent("");
  };

  // DELETE NOTE
  const handleDelete = async (id) => {
    if (!user?.id) return;

    const result = await deleteNote(id, user.id);

    if (result?.error) {
      return;
    }
  };

  return (
    <div className="h95 bg72 p2">

      <div style={{ maxWidth: "800px" }}>

        <h2>My Secure Notes</h2>

        {/* ERROR MESSAGE */}
        {error && (
          <p style={{ color: "red" }}>
            Error: {error}
          </p>
        )}

        {/* ADD / EDIT FORM */}
        <form onSubmit={handleSubmit}>

          <input
            type="text"
            placeholder="Note title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w100 fsm bg70 mb1"
          />

          <textarea
            placeholder="Write your note..."
            rows={3}
            spellCheck={false}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="bg70 fsm br1 mb1"
          />

          <div className="fx mb2">

            <button
              className="bg51"
              type="submit"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Note"
                  : "Add Note"}
            </button>

            {editingId && (
              <button
                type="button"
                className="bg51"
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

        {/* NOTES LIST */}

        {loading ? (

          <p>Loading notes...</p>

        ) : notes.length === 0 ? (

          <p>No notes yet. Create your first one above!</p>

        ) : (

          <div
            className="w100"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "1rem"
            }}
          >

            {notes.map((note) => (

              <div
                key={note.id}
                className="bg70 p2 br2"
              >

                <div className="fxc jsb">

                  <h3 style={{ margin: "0 0 0.5rem 0" }}>
                    {note.title}
                  </h3>

                  <div
                    style={{
                      display: "flex",
                      gap: "0.5rem"
                    }}
                  >

                    <button
                      type="button"
                      className="bg51"
                      onClick={() => handleEdit(note)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="bg30"
                      onClick={() => handleDelete(note.id)}
                    >
                      Delete
                    </button>

                  </div>

                </div>

                <p style={{ margin: "0 0 0.75rem 0" }}>
                  {note.content}
                </p>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}
