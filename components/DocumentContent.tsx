import type { DocBlock } from "../lib/document-content/types";

export function DocumentContent({ blocks }: { blocks: DocBlock[] }) {
  return (
    <div className="docBody">
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}

function Block({ block }: { block: DocBlock }) {
  switch (block.type) {
    case "h1":
      return <p className="docKicker">{block.text}</p>;
    case "h2": {
      const section = /^\d{2}\.\s/.test(block.text);
      return (
        <h2 className={"docH2" + (section ? " docSectionTitle" : "")}>
          {block.text}
        </h2>
      );
    }
    case "h3":
      return (
        <h3
          className={
            "docH3" +
            (/^\d+ من \d+/.test(block.text)
              ? " docCablePart"
              : " docSectionSubtitle")
          }
        >
          {block.text}
        </h3>
      );
    case "h4":
      return <h4 className="docH4">{block.text}</h4>;
    case "p":
      return <p className="docP">{block.text}</p>;
    case "ul":
      return (
        <ul className="docUl">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div className="docTableWrap" tabIndex={0}>
          <table className="docTable">
            {block.headers.length > 0 && (
              <thead>
                <tr>
                  {block.headers.map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {block.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "figures":
      return (
        <div className="docFigureGrid" role="group" aria-label="صور التعبئة">
          {block.items.map((fig) => (
            <figure key={fig.src} className="docFigure">
              <span className="docFigureMedia">
                <img src={fig.src} alt={fig.alt} loading="lazy" decoding="async" />
              </span>
              {fig.caption && (
                <figcaption className="docFigureCap">{fig.caption}</figcaption>
              )}
            </figure>
          ))}
        </div>
      );
    case "product":
      return (
        <article className="docProduct">
          <div className="docProductHead">
            <span className="docProductCode">{block.code}</span>
            <div>
              <h3>{block.title}</h3>
              {block.subtitle && (
                <p className="docProductSub" dir="ltr">
                  {block.subtitle}
                </p>
              )}
            </div>
          </div>
          <ul>
            {block.body.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </article>
      );
    default:
      return null;
  }
}