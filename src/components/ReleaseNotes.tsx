import type { ReactNode } from "react";

/**
 * Renders the small subset of Markdown that GitHub release notes actually
 * use: headings, bullet lists, paragraphs, **bold**, `code` and
 * [links](https://...). Builds React elements directly rather than
 * injecting HTML, so nothing in a release body can ever run as markup.
 */

const INLINE_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  return text.split(INLINE_PATTERN).map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={key}>{part.slice(1, -1)}</code>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const href = link[2];
      // Only real web links become clickable; anything else stays text.
      return /^https?:\/\//i.test(href) ? (
        <a key={key} href={href} target="_blank" rel="noreferrer">
          {link[1]}
        </a>
      ) : (
        link[1]
      );
    }
    return part;
  });
}

export default function ReleaseNotes({ body }: { body: string }) {
  const blocks: ReactNode[] = [];
  let bullets: string[] = [];
  let paragraph: string[] = [];

  const flushBullets = () => {
    if (bullets.length === 0) return;
    const k = blocks.length;
    blocks.push(
      <ul key={`ul-${k}`}>
        {bullets.map((b, i) => (
          <li key={i}>{renderInline(b, `li-${k}-${i}`)}</li>
        ))}
      </ul>
    );
    bullets = [];
  };
  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const k = blocks.length;
    blocks.push(<p key={`p-${k}`}>{renderInline(paragraph.join(" "), `p-${k}`)}</p>);
    paragraph = [];
  };

  for (const rawLine of body.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.trim();
    const bullet = line.match(/^[-*+]\s+(.*)$/);
    const heading = line.match(/^#{1,6}\s+(.*)$/);

    if (bullet) {
      flushParagraph();
      bullets.push(bullet[1]);
    } else if (heading) {
      flushBullets();
      flushParagraph();
      const k = blocks.length;
      blocks.push(
        <p key={`h-${k}`} className="release-notes-heading">
          {renderInline(heading[1], `h-${k}`)}
        </p>
      );
    } else if (line === "") {
      flushBullets();
      flushParagraph();
    } else {
      flushBullets();
      paragraph.push(line);
    }
  }
  flushBullets();
  flushParagraph();

  return <div className="release-notes">{blocks}</div>;
}
