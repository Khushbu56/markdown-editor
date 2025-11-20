import React, { useEffect, useMemo, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import Sidebar from "../components/Sidebar";
import Editor from "../components/Editor";
import Preview from "../components/Preview";
import { loadNotes, saveNotes } from "../utils/storage";
import { Note } from "../types";
import useKeyboardShortcuts from "../hooks/useKeyboardShortcuts";
import { useDebouncedEffect } from "../hooks/useDebouncedEffect";
import ConfirmModal from "../components/ConfirmModal";
import { MdLightMode, MdDarkMode } from "react-icons/md";

export default function Home() {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes());
  const [selectedId, setSelectedId] = useState<string | null>(
    notes[0]?.id ?? null
  );
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [content, setContent] = useState("");
  const [query, setQuery] = useState("");
  const [dark, setDark] = useState(true);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const lower = query.toLowerCase();
  const [tags, setTags] = useState<string[]>([]);

  const filteredNotes = notes.filter((note) => {
    return (
      note.title.toLowerCase().includes(lower) ||
      note.content.toLowerCase().includes(lower) ||
      note.tags?.some((tag) => tag.toLowerCase().includes(lower))
    );
  });

  useEffect(() => {
    if (notes.length && !selectedId) setSelectedId(notes[0].id);
  }, [notes, selectedId]);

  useEffect(() => {
    if (!selectedId) return;
    const note = notes.find((n) => n.id === selectedId);
    if (note) {
      setTitle(note.title);
      setSubtitle(note.subtitle);
      setContent(note.content);
      setTags(note.tags || []);
    }
  }, [selectedId]);

  useDebouncedEffect(
    () => {
      if (!selectedId) return;
      setNotes((prev) => {
        const idx = prev.findIndex((n) => n.id === selectedId);
        if (idx === -1) return prev;
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          title,
          content,
          tags,
          updatedAt: Date.now(),
        };
        saveNotes(copy);
        return copy;
      });
    },
    [title, content, tags, selectedId],
    2000
  );

  useEffect(() => {
    // persist full list whenever notes changes
    saveNotes(notes);
  }, [notes]);

  const actions = useMemo(
    () => ({
      newNote: () => createNote(),
      save: () => manualSave(),
    }),
    [notes, title, content, selectedId]
  );
  useKeyboardShortcuts(actions);

  function createNote() {
    const n: Note = {
      id: uuidv4(),
      title: "Untitled",
      content: "",
      updatedAt: Date.now(),
      tags: [],
    };
    setNotes((p) => [n, ...p]);
    setSelectedId(n.id);
  }

  function manualSave() {
    if (!selectedId) return;
    setNotes((prev) => {
      const idx = prev.findIndex((n) => n.id === selectedId);
      if (idx === -1) return prev;
      const copy = [...prev];
      copy[idx] = {
        ...copy[idx],
        title,
        content,
        tags,
        updatedAt: Date.now(),
      };
      saveNotes(copy);
      return copy;
    });
  }

  function deleteNote(id: string) {
    setDeleteId(id);
    setShowDeletePopup(true);
  }
  function confirmDelete() {
    if (!deleteId) return;

    setNotes((p) => p.filter((n) => n.id !== deleteId));

    if (deleteId === selectedId) {
      const next = notes.find((n) => n.id !== deleteId);
      setSelectedId(next?.id ?? null);
    }

    setShowDeletePopup(false);
    setDeleteId(null);
  }
  function cancelDelete() {
    setShowDeletePopup(false);
    setDeleteId(null);
  }

  const selectedNote = useMemo(
    () => notes.find((n) => n.id === selectedId) || null,
    [notes, selectedId]
  );
  function updateNote(id: string, changes: Partial<Note>) {
    setNotes((prev) => {
      const idx = prev.findIndex((n) => n.id === id);
      if (idx === -1) return prev;
      const updated = [...prev];
      updated[idx] = { ...updated[idx], ...changes, updatedAt: Date.now() };
      saveNotes(updated);
      return updated;
    });
  }

  const filtered = notes.filter((n) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  });

  return (
    <div className={`${dark ? "dark" : ""}`}>
      <div className="min-h-screen flex bg-gray-50 dark:bg-slate-900 text-slate-900 dark:text-white">
        <Sidebar
          notes={filteredNotes}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onNew={createNote}
          onDelete={deleteNote}
          query={query}
          setQuery={setQuery}
        />

        <main className="flex-1 flex flex-col">
          <div className="flex items-center gap-2 p-2 border-b bg-white dark:bg-slate-800">
            {/* Dark/Light Mode Button with Tooltip */}
            <div className="relative group">
              <button
                onClick={() => setDark((d) => !d)}
                className="
        flex items-center justify-center
        p-2 rounded-lg transition
        hover:bg-gray-200 dark:hover:bg-slate-700
      "
              >
                {dark ? (
                  <MdLightMode className="w-6 h-6 text-yellow-500" />
                ) : (
                  <MdDarkMode className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                )}
              </button>

              {/* Tooltip below button */}
              <span
                className="
      absolute top-full mt-2 left-1/2 transform -translate-x-1/2
      px-2 py-1 text-sm text-white bg-gray-800 dark:bg-gray-700 rounded
      opacity-0 group-hover:opacity-100 transition-opacity duration-200
      whitespace-nowrap z-10
    "
              >
                {dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              </span>
            </div>
          </div>

          {selectedId ? (
            <div className="flex flex-1">
              <div className="w-1/2 border-r flex flex-col">
                <Editor
                  key={selectedId}
                  title={title}
                  subtitle={subtitle}
                  content={content}
                  tags={tags || []}
                  onTitleChange={setTitle}
                  onSubtitleChange={setSubtitle}
                  onContentChange={setContent}
                  onTagsChange={(updatedTags) => {
                    setTags(updatedTags);
                    updateNote(selectedId, { tags: updatedTags });
                  }}
                />
              </div>
              <div className="w-1/2">
                <Preview title={title} content={content} subtitle={subtitle} />
              </div>
            </div>
          ) : (
            <div className="p-6">Select or create a note to begin.</div>
          )}
        </main>
        <ConfirmModal
          open={showDeletePopup}
          title="Delete Note?"
          message="This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      </div>
    </div>
  );
}
