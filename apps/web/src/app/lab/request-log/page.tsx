import type { Metadata } from "next";
import { Part } from "@/features/inspect/part";
import { RequestLog } from "@/features/request-log/request-log";

export const metadata: Metadata = {
  title: "50,000 rows",
  description: "A table with 50,000 rows that you can search, filter and sort as you type.",
};

export default function RequestLogPage() {
  return (
    <div className="wrap py-12 sm:py-20">
      <h1 className="display text-4xl sm:text-6xl">50,000 rows, about 20 on the page</h1>
      <p className="mt-5 mb-10 max-w-[65ch] text-lg">
        This is a day of made-up website requests. Scroll it, search it, or sort by time taken. Only
        the rows you can see are drawn, so the page stays quick however long the list gets.
      </p>
      <Part
        name="Request log"
        file="src/features/request-log/request-log.tsx"
        note="A real table element, so screen readers get rows and columns. Search uses a deferred value to keep typing smooth."
      >
        <RequestLog />
      </Part>
      <div className="prose mt-14">
        <h2>How it works</h2>
        <p>
          Every row has the same height, so the scroll position says exactly which rows are visible.
          Two empty rows, one above and one below, stand in for everything else and keep the
          scrollbar honest.
        </p>
        <p>
          The cost is that your browser's own find-in-page can't see rows that aren't drawn, which
          is why the table has its own search.
        </p>
      </div>
    </div>
  );
}
