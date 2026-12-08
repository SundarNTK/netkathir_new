// House style: no long dashes in published text. Blog posts live in the database, so they are tidied as they are
// read for the website. The stored posts (and the admin editor) are left exactly as written.
const DASH = "(?:\u2014|\u2015|\u2013|&mdash;|&ndash;|&#8212;|&#8211;)";
const SPACE = "(?:\s|&nbsp;)*";
const RANGE = new RegExp(`(\d)${SPACE}${DASH}${SPACE}(?=\d)`, "g"); // 10 – 15  ->  10-15
const COMPOUND = /(\w)(?:\u2013|&ndash;|&#8211;)(?=\w)/g; // follow–up  ->  follow-up
const LEADING = new RegExp(`^${SPACE}${DASH}${SPACE}`);
const BREAK = new RegExp(`${SPACE}${DASH}${SPACE}`, "g");

/** A sentence or paragraph: a dash used as a pause becomes a comma. */
export function plainText(text: string, pause = ", ") {
  return text.replace(RANGE, "$1-").replace(COMPOUND, "$1-").replace(LEADING, "").replace(BREAK, pause);
}

/** A heading: "Name – what it does" reads best with a colon. */
export const plainTitle = (title: string) => plainText(title, ": ");

/** Same for article HTML, touching only the text between tags (never links or attributes). */
export function plainHtml(html: string) {
  return html
    .split(/(<[^>]*>)/)
    .map((part, i) => (i % 2 ? part : part.replace(RANGE, "$1-").replace(COMPOUND, "$1-").replace(BREAK, ", ")))
    .join("");
}
