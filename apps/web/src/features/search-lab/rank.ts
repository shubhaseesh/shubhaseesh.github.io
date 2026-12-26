import data from "./data.json";

/**
 * A small hybrid search. The meaning scores were made once with the all-MiniLM-L6-v2 embedding
 * model and saved in data.json. Keyword search and the merging run here, in the browser.
 */
export const articles = data.articles;
export const questions = data.questions;
export type Question = (typeof questions)[number];

export const orders = ["Meaning", "Keywords", "Combined", "Combined, then re-sorted"] as const;
export type Order = (typeof orders)[number];

const ignored = new Set(
  "a an and are as at be by can do does for from get go how i if in is it lots my of on or our the there this to until we what when who will you your".split(
    " ",
  ),
);
const words = (text: string) =>
  (
    text
      .toLowerCase()
      .replaceAll("'", "")
      .match(/[a-z0-9]+/g) ?? []
  ).filter((word) => !ignored.has(word));

const documents = articles.map(({ title, text }) => words(`${title} ${text}`));
const average = documents.reduce((sum, list) => sum + list.length, 0) / documents.length;

/** BM25: rare words count more, and long articles don't win just by being long. */
function keywordScores(question: string) {
  const terms = [...new Set(words(question))].map((term) => {
    const found = documents.filter((list) => list.includes(term)).length;
    return { term, weight: Math.log(1 + (documents.length - found + 0.5) / (found + 0.5)) };
  });
  return documents.map((list) =>
    terms.reduce((sum, { term, weight }) => {
      const count = list.filter((word) => word === term).length;
      return sum + (weight * count * 2.2) / (count + 1.2 * (0.25 + (0.75 * list.length) / average));
    }, 0),
  );
}

const sortBy = (scores: number[]) =>
  scores.map((_, index) => index).sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0));

/** Every article, best first, with its place in each of the two searches. */
export function search(question: Question, order: Order, windows: boolean) {
  const meaning = windows ? question.windows : question.whole;
  const keywords = keywordScores(question.text);
  const byMeaning = sortBy(meaning);
  const byKeywords = sortBy(keywords).filter((index) => (keywords[index] ?? 0) > 0);

  // Reciprocal rank fusion: only the places count, because the two scores can't be compared.
  const fused = articles.map((_, index) => {
    const places = [byMeaning.indexOf(index), byKeywords.indexOf(index)];
    return places.reduce((sum, place) => sum + (place < 0 ? 0 : 1 / (61 + place)), 0);
  });
  const ranked =
    order === "Keywords" ? sortBy(keywords) : order === "Combined" ? sortBy(fused) : byMeaning;

  return ranked.map((index) => ({
    index,
    meaning: byMeaning.indexOf(index) + 1,
    keywords: byKeywords.indexOf(index) + 1,
  }));
}

export const placeOfAnswer = (question: Question, order: Order, windows: boolean) =>
  search(question, order, windows).findIndex(({ index }) => index === question.answer) + 1;
