import React, { useState } from "react";
import MarkdownPreview from "@uiw/react-markdown-preview";
import { onExportHTML, onExportPDF } from "../utils/exportUtils";
import { BsFiletypeHtml } from "react-icons/bs";
import { FaFilePdf } from "react-icons/fa6";
import { AiOutlineCopy } from "react-icons/ai";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize from "rehype-sanitize";
import { defaultSchema } from "hast-util-sanitize";
import "highlight.js/styles/github.css";
import "github-markdown-css/github-markdown.css";

type Props = {
  title: string;
  subtitle: string;
  content: string;
};

export default function Preview({ title, subtitle, content }: Props) {
  const [dark, setDark] = useState(true);
  const [copied, setCopied] = useState(false);

  const nothing = !title.trim() && !content.trim();

  // allow target and rel on <a> (so links can open in new tab safely)
  const customSchema = {
    ...defaultSchema,
    attributes: {
      ...defaultSchema.attributes,
      a: [...(defaultSchema.attributes?.a ?? []), "target", "rel"],
    },
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Failed to copy!", err);
    }
  };

  if (nothing) {
    return (
      <div className="p-10 text-center text-slate-400 dark:text-slate-500">
        Nothing to preview
      </div>
    );
  }

  return (
    <div
      className="p-6 h-full overflow-auto bg-white dark:bg-slate-900"
      data-color-mode="dark"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300">
          Preview
        </h2>

        <div className="flex items-center gap-4">
          {/* Export HTML */}
          <div className="relative group">
            <button
              className="text-blue-500 hover:text-blue-400 text-2xl"
              onClick={() => onExportHTML(title, content)}
            >
              <BsFiletypeHtml size={26} />
            </button>
            <span className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-2 py-1 text-sm text-white bg-gray-800 dark:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
              Export as HTML
            </span>
          </div>

          {/* Export PDF */}
          <div className="relative group">
            <button
              className="text-red-500 hover:text-red-400 text-2xl"
              onClick={() => onExportPDF(title, content)}
            >
              <FaFilePdf />
            </button>
            <span className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-2 py-1 text-sm text-white bg-gray-800 dark:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
              Export as PDF
            </span>
          </div>

          {/* Copy */}
          <div className="relative group">
            <button
              className="text-green-500 hover:text-green-400 text-2xl"
              onClick={handleCopy}
            >
              <AiOutlineCopy size={26} />
            </button>
            <span className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-2 py-1 text-sm text-white bg-gray-800 dark:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
              {copied ? "Copied!" : "Copy Content"}
            </span>
          </div>
        </div>
      </div>

      {/* Title */}
      <h1 className="text-2xl font-bold mb-3 text-slate-900 dark:text-white">
        {title || "Untitled Note"}
      </h1>

      {subtitle && (
        <h3 className="text-lg mb-4 text-slate-600 dark:text-slate-400 italic">
          {subtitle}
        </h3>
      )}

      <div className="border-b mb-4 border-slate-300 dark:border-slate-700"></div>
      <div className="prose prose-invert max-w-none">
        <MarkdownPreview
          source={content || "No content"}
          className="markdown-body max-w-none p-4"
          style={{
            background: "transparent",
            color: "inherit",
          }}
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight, [rehypeSanitize, customSchema]]}
          wrapperElement={{
            "data-color-mode": dark ? "dark" : "light",
          }}
        />
      </div>
    </div>
  );
}
