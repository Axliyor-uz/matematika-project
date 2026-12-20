import "katex/dist/katex.min.css";
import katex from "katex";
import type { ReactNode } from "react";

/*
 * Renders the assistant's answers: paragraphs, numbered and bulleted lists, **bold**,
 * and LaTeX ($…$ inline, $$…$$ displayed) with KaTeX. Model text is only ever rendered
 * as React text; KaTeX output is the only HTML (it escapes its input).
 */

const cache = new Map<string, string>();
function tex(source: string, display: boolean) {
  const key = `${display ? "D" : "I"}${source}`;
  let html = cache.get(key);
  if (html === undefined) {
    html = katex.renderToString(source, { throwOnError: false, strict: false, displayMode: display });
    if (cache.size > 500) cache.clear();
    cache.set(key, html);
  }
  return html;
}

function inline(text: string): ReactNode[] {
  return text.split(/(\$\$[^$]+\$\$|\$[^$\n]+?\$|\*\*[^*\n]+?\*\*)/g).map((part, i) => {
    if (part.length > 4 && part.startsWith("$$") && part.endsWith("$$")) {
      return <span key={i} className="block overflow-x-auto py-1" dangerouslySetInnerHTML={{ __html: tex(part.slice(2, -2), true) }} />;
    }
    if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) {
      return <span key={i} dangerouslySetInnerHTML={{ __html: tex(part.slice(1, -1), false) }} />;
    }
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {inline(part.slice(2, -2))}
        </strong>
      );
    }
    return part;
  });
}

type Block =
  | { kind: "p"; lines: string[] }
  | { kind: "h"; text: string }
  | { kind: "math"; text: string }
  | { kind: "ol"; start: number; items: string[] }
  | { kind: "ul"; items: string[] };

function parse(source: string): Block[] {
  const text = source
    // Accept \[…\] and \(…\) too, in case the model uses them.
    .replace(/\\\[([\s\S]+?)\\\]/g, "$$$$$1$$$$")
    .replace(/\\\(([\s\S]+?)\\\)/g, "$$$1$$")
    // A displayed formula gets a line of its own.
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, body: string) => `\n$$${body.replace(/\s*\n\s*/g, " ")}$$\n`);

  const blocks: Block[] = [];
  const last = () => blocks[blocks.length - 1];
  let breakBefore = true;

  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      breakBefore = true;
      continue;
    }
    const ol = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
    const ul = line.match(/^\s*[-*•]\s+(.*)$/);
    const h = line.match(/^\s*#{1,4}\s+(.*)$/);
    const math = line.match(/^\s*\$\$([^$]+)\$\$\s*$/);
    const prev = last();

    if (math) blocks.push({ kind: "math", text: math[1] });
    else if (h) blocks.push({ kind: "h", text: h[1] });
    else if (ol) {
      if (prev?.kind === "ol") prev.items.push(ol[2]);
      else blocks.push({ kind: "ol", start: Number(ol[1]), items: [ol[2]] });
    } else if (ul) {
      if (prev?.kind === "ul") prev.items.push(ul[1]);
      else blocks.push({ kind: "ul", items: [ul[1]] });
    } else if (!breakBefore && (prev?.kind === "ol" || prev?.kind === "ul")) {
      // A wrapped line continues the list item above it.
      prev.items[prev.items.length - 1] += ` ${line.trim()}`;
    } else if (!breakBefore && prev?.kind === "p") prev.lines.push(line);
    else blocks.push({ kind: "p", lines: [line] });
    breakBefore = false;
  }
  return blocks;
}

export function RichText({ text }: { text: string }) {
  return (
    <div className="space-y-2 [&_.katex]:text-[1.05em] [&_.katex-display]:my-0">
      {parse(text).map((block, i) => {
        switch (block.kind) {
          case "math":
            return <div key={i} className="overflow-x-auto py-0.5" dangerouslySetInnerHTML={{ __html: tex(block.text, true) }} />;
          case "h":
            return (
              <p key={i} className="font-semibold text-ink">
                {inline(block.text)}
              </p>
            );
          case "ol":
            return (
              <ol key={i} start={block.start} className="list-decimal space-y-1.5 pl-5 marker:font-semibold marker:text-brand">
                {block.items.map((item, j) => (
                  <li key={j}>{inline(item)}</li>
                ))}
              </ol>
            );
          case "ul":
            return (
              <ul key={i} className="list-disc space-y-1 pl-5 marker:text-brand">
                {block.items.map((item, j) => (
                  <li key={j}>{inline(item)}</li>
                ))}
              </ul>
            );
          default:
            return (
              <p key={i}>
                {block.lines.map((line, j) => (
                  <span key={j}>
                    {j > 0 && <br />}
                    {inline(line)}
                  </span>
                ))}
              </p>
            );
        }
      })}
    </div>
  );
}
