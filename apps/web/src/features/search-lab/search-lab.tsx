"use client";

import { Check, EyeOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { articles, type Order, orders, placeOfAnswer, questions, search } from "./rank";

const notes: Record<Order, string> = {
  Meaning: "Finds text that means something similar, even in other words.",
  Keywords: "Finds the same words. Good with names, numbers and codes.",
  Combined: "Merges both lists by place, so an article that is high in either one comes up.",
  "Combined, then re-sorted":
    "Merges both lists, then sorts by the meaning score. The result is the same as Meaning alone: the keyword search did its work for nothing.",
};

const option =
  "flex min-h-11 cursor-pointer items-center rounded-lg border-2 border-line px-3.5 text-left font-semibold hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-ground";

export function SearchLab() {
  const [picked, setPicked] = useState(8);
  const [order, setOrder] = useState<Order>("Meaning");
  const [windows, setWindows] = useState(false);
  const question = questions[picked];
  if (!question) return null;

  const results = search(question, order, windows);
  const places = questions.map((item) => placeOfAnswer(item, order, windows));
  const top = places.filter((place) => place <= 3).length;
  const first = places.filter((place) => place === 1).length;
  const place = places[picked] ?? 0;
  const answer = articles[question.answer];
  const at = answer?.text.indexOf(question.phrase) ?? 0;
  const unread = !windows && at >= (answer?.read ?? 0);

  return (
    <section
      aria-label="Search lab"
      className="demo overflow-hidden rounded-2xl border-2 border-line bg-ground"
    >
      <div className="grid gap-6 bg-haze p-5 sm:p-7 lg:grid-cols-2">
        <fieldset>
          <legend className="mb-2 font-bold">Order the results by</legend>
          <div className="flex flex-wrap gap-2">
            {orders.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={item === order}
                onClick={() => setOrder(item)}
                className={option}
              >
                {item}
              </button>
            ))}
          </div>
          <p className="mt-3 max-w-[52ch]">{notes[order]}</p>
        </fieldset>
        <fieldset>
          <legend className="mb-2 font-bold">The embedding model reads</legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={!windows}
              onClick={() => setWindows(false)}
              className={option}
            >
              The start of each article
            </button>
            <button
              type="button"
              aria-pressed={windows}
              onClick={() => setWindows(true)}
              className={option}
            >
              All of it, in windows
            </button>
          </div>
          <p className="mt-3 max-w-[52ch]">
            {windows
              ? "Each article is cut into overlapping pieces that fit the model, and the best piece counts."
              : "The model stops after 256 word pieces and gives no error. Here that leaves 48% of the text unread."}
          </p>
        </fieldset>
      </div>

      <div className="border-line border-y-2 p-5 sm:p-7">
        <p role="status" className="text-lg">
          The right article is in the top 3 for{" "}
          <strong className="display text-2xl tabular-nums">
            {top} of {questions.length}
          </strong>{" "}
          questions, and first for <strong>{first}</strong>.
        </p>
        <p className="mt-1 text-muted">
          Each square is a question. The number is the place of the right article.
        </p>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {questions.map((item, index) => {
            const found = places[index] ?? 0;
            return (
              <li key={item.text}>
                <button
                  type="button"
                  aria-pressed={index === picked}
                  aria-label={`${found}: ${item.text}`}
                  title={item.text}
                  onClick={() => setPicked(index)}
                  className={cn(
                    "size-11 cursor-pointer rounded-lg font-bold tabular-nums outline-offset-2 aria-pressed:outline-3 aria-pressed:outline-ink",
                    found <= 3 ? "bg-field text-on-field" : "border-2 border-ink border-dashed",
                  )}
                >
                  {found}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[3fr_2fr]">
        <div>
          <label className="block">
            <span className="mb-1 block font-bold">Question</span>
            <select
              className="field w-full"
              value={picked}
              onChange={(event) => setPicked(Number(event.target.value))}
            >
              {questions.map((item, index) => (
                <option key={item.text} value={index}>
                  {item.text}
                </option>
              ))}
            </select>
          </label>
          <ol className="mt-5 space-y-2">
            {results.slice(0, 5).map((result, index) => {
              const right = result.index === question.answer;
              return (
                <li
                  key={result.index}
                  className={cn(
                    "flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg px-4 py-3",
                    right ? "bg-field text-on-field" : "bg-haze",
                  )}
                >
                  <span className="w-4 font-bold tabular-nums">{index + 1}</span>
                  <span className="flex min-w-40 flex-1 items-center gap-2 font-semibold">
                    {articles[result.index]?.title}
                    {right && <Check aria-label="Right article" className="size-5" />}
                  </span>
                  <span className="text-sm tabular-nums">
                    Meaning {result.meaning}, keywords {result.keywords || "none"}
                  </span>
                </li>
              );
            })}
          </ol>
          {place > 5 && (
            <p className="mt-3 font-semibold">
              The right article, {answer?.title}, is number {place}.
            </p>
          )}
        </div>
        <div>
          <p className="font-bold">Where the answer stands: {answer?.title}</p>
          <blockquote className="mt-3 border-ink border-l-4 pl-4 text-lg">
            {sentence(answer?.text ?? "", at)}
          </blockquote>
          {unread && (
            <p className="mt-4 flex gap-2.5">
              <EyeOff aria-hidden className="mt-0.5 size-5 shrink-0" />
              <span>
                The embedding model never read this part. If meaning finds the article anyway, it is
                because of its first half.
              </span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/** The whole sentence around a position in the text. */
function sentence(text: string, at: number) {
  const start = Math.max(text.lastIndexOf(". ", at) + 2, text.lastIndexOf("\n", at) + 1);
  const end = text.indexOf(".", at);
  return text.slice(start === 1 ? 0 : start, end + 1);
}
