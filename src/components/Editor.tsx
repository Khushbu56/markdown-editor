import React, { useState } from "react";

type Props = {
  title: string;
  subtitle: string;
  content: string;
  tags: string[];
  onTitleChange: (s: string) => void;
  onSubtitleChange: (s: string) => void;
  onContentChange: (s: string) => void;
  onTagsChange: (tags: string[]) => void;
};

export default function Editor({
  title,
  subtitle,
  content,
  tags,
  onTitleChange,
  onSubtitleChange,
  onContentChange,
  onTagsChange,
}: Props) {
  const [tagInput, setTagInput] = useState("");

  const addTag = () => {
    const newTag = tagInput.trim();
    if (newTag && !tags.includes(newTag)) {
      onTagsChange([...tags, newTag]);
    }
    setTagInput("");
  };

  return (
    <div className="flex flex-col h-full p-2">
      {/* Title */}
      <input
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="Title"
        className="p-3 border-b bg-transparent outline-none"
      />

      {/* Subtitle */}
      <input
        value={subtitle}
        onChange={(e) => onSubtitleChange(e.target.value)}
        placeholder="Subtitle"
        className="p-2 mt-2 text-sm border-b bg-transparent outline-none text-slate-600 dark:text-slate-300"
      />

      {/* Tags Input */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {/* Tag badges */}
        {/* {tags.map((tag) => (
          <span
            key={tag}
            onClick={() => onTagsChange(tags.filter((t) => t !== tag))}
            className="px-2 py-1 bg-indigo-200 dark:bg-indigo-700 text-indigo-800 dark:text-indigo-100 text-xs rounded cursor-pointer hover:opacity-80"
          >
            #{tag} ✕
          </span>
        ))} */}

        {/* Input */}
        {/* <input
          className="border px-2 py-1 text-sm rounded bg-transparent outline-none"
          placeholder="Add tag..."
          value={tagInput}
          onChange={(e) => {
            setTagInput(e.target.value);
            console.log("Tag input value:", e.target.value);
          }}
          onKeyDown={(e) => e.key === "Enter" && addTag()}
        /> */}
      </div>

      {/* Content */}
      <textarea
        value={content}
        onChange={(e) => onContentChange(e.target.value)}
        className="flex-1 p-3 resize-none mt-3 bg-transparent outline-none"
        placeholder="Write markdown..."
      />
    </div>
  );
}
