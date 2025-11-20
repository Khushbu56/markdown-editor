import MarkdownIt from "markdown-it";
import mila from "markdown-it-link-attributes";
import taskLists from "markdown-it-task-lists";
import attrs from "markdown-it-attrs";
import hljs from "highlight.js";

// Initialize MarkdownIt properly
const md = new MarkdownIt({
  html: true,
  breaks: true,
  linkify: true,
  highlight: function (str: any, lang: any) {
    if (lang && hljs.getLanguage(lang)) {
      return `<pre class="hljs"><code>${
        hljs.highlight(str, { language: lang }).value
      }</code></pre>`;
    }
    return `<pre class="hljs"><code>${md.utils.escapeHtml(str)}</code></pre>`;
  },
})
  .use(taskLists)
  .use(attrs)
  .use(mila, {
    attrs: {
      target: "_blank",
      rel: "noopener",
    },
  });

// Export HTML
export function onExportHTML(title: string, content: string) {
  const html = `
    <html>
      <head>
        <meta charset="UTF-8" />
        <style>
          body { font-family: Arial; padding: 20px; }
          h1 { margin-bottom: 10px; }
          hr { margin: 20px 0; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <hr />
        ${md.render(content)}
      </body>
    </html>
  `;

  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${title || "note"}.html`;
  link.click();
  URL.revokeObjectURL(url);
}

// Export PDF
export async function onExportPDF(title: string, content: string) {
  const html = md.render(content);
  const win = window.open("", "_blank");
  win!.document.write(`
    <html>
      <head><title>${title}</title></head>
      <body>
        <h1>${title}</h1>
        <hr/>
        ${html}
      </body>
    </html>
  `);
  win!.print();
}
