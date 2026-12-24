export type DocFigure = { src: string; alt: string; caption?: string };

export type DocBlock =
  | { type: "h1" | "h2" | "h3" | "h4"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "product"; code: string; title: string; subtitle?: string; body: string[] }
  | { type: "figures"; items: DocFigure[] };

export type DocumentContent = { id: string; blocks: DocBlock[] };