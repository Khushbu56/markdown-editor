import React from "react";
import { Note } from "../types";
import { RiDeleteBin5Fill } from "react-icons/ri";
import { MdNoteAdd } from "react-icons/md";
import { IoSearchOutline } from "react-icons/io5";

type Props = {
  notes: Note[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  query: string;
  setQuery: (s: string) => void;
};

export default function Sidebar({
  notes,
  selectedId,
  onSelect,
  onNew,
  onDelete,
  query,
  setQuery,
}: Props) {
  return (
    <aside className="w-72 border-r p-3 flex flex-col gap-3 bg-white dark:bg-slate-900">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">Notes</h2>

        {/* Add Note Button with Tooltip */}
        <div className="ml-auto relative group">
          <button
            onClick={onNew}
            className="
          flex items-center justify-center
          p-2 rounded-lg
          transition-all duration-200
          hover:bg-gray-200
          dark:hover:bg-slate-700
        "
          >
            <MdNoteAdd className="w-7 h-7 text-gray-700 dark:text-gray-200" />
          </button>

          <span
            className="
          absolute top-full mb-2 left-1/2 transform -translate-x-1/2
          px-2 py-1 text-sm text-white bg-gray-800 dark:bg-gray-700 rounded
          opacity-0 group-hover:opacity-100 transition-opacity duration-200
          whitespace-nowrap z-10
        "
          >
            Add New Note
          </span>
        </div>
      </div>

      <div className="relative">
        <IoSearchOutline className="w-5 h-5 text-slate-500 absolute left-2 top-2.5 pointer-events-none" />

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search notes..."
          className="pl-9 p-2 rounded border w-full bg-gray-50 dark:bg-slate-800"
        />
      </div>

      <div className="overflow-auto flex-1">
        {notes.length === 0 && (
          <div className="text-sm text-slate-500">No notes yet</div>
        )}

        <ul className="mt-2">
          {notes.map((n) => (
            <li
              key={n.id}
              onClick={() => onSelect(n.id)}
              className={`p-3 rounded cursor-pointer mb-3 border ${
                n.id === selectedId
                  ? "bg-slate-100 dark:bg-slate-800"
                  : "bg-white dark:bg-slate-900"
              }`}
            >
              <div className="font-semibold truncate text-base">
                {n.title || "Untitled"}
              </div>

              <div className="text-xs mt-1 text-slate-500 truncate">
                {n.content.split("\n").join(" ").slice(0, 80)}
              </div>

              <div className="flex flex-wrap gap-1 mt-1">
                {n.tags?.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] px-2 py-0.5 bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-200 rounded"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Date + Delete Button with Tooltip */}
              <div className="flex items-center justify-between mt-2">
                <span className="text-[11px] text-slate-400">
                  {new Date(n.updatedAt).toLocaleDateString()}
                </span>

                <div className="relative group">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(n.id);
                    }}
                    className="text-red-500 hover:text-red-700"
                  >
                    <RiDeleteBin5Fill className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
