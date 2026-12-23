/* Small words stay lower case, unless they start or end the title or follow a full stop, question mark or colon. */
const small = new Set("a an and as at but by for in nor of off on or per the to up via".split(" "));

/** Title case for headings and page titles. Words that already have a capital, such as PhD or YourPlace, are left alone. */
export function titleCase(text: string) {
  const words = text.split(" ");
  return words.map((word, i) => {
    const plain = word.replace(/[^\p{L}'’-]/gu, "").toLowerCase();
    const edge = i === 0 || i === words.length - 1 || /[.?!:]$/.test(words[i - 1]) || /[.?!:]$/.test(word);
    if (!edge && small.has(plain)) return word;
    return word.split("-").map((part, n) => (n > 0 && small.has(part.toLowerCase()) ? part : /\p{Lu}/u.test(part) ? part : part.replace(/\p{L}/u, (c) => c.toUpperCase()))).join("-");
  }).join(" ");
}
