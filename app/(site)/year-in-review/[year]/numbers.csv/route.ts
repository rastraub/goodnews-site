import { YEAR_NUMBERS_YEAR, getYearNumbersSheet, renderYearNumbersCsv } from "@/lib/year-numbers";
import { isYearInReviewEdition } from "@/lib/year-in-review";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ year: String(YEAR_NUMBERS_YEAR) }];
}

export async function GET(_request: Request, context: { params: Promise<{ year: string }> }) {
  const { year: raw } = await context.params;
  const year = Number(raw);
  if (!isYearInReviewEdition(year) || year !== YEAR_NUMBERS_YEAR) return new Response("Not found", { status: 404 });
  const sheet = getYearNumbersSheet(year);
  return new Response(renderYearNumbersCsv(sheet), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="good-news-by-the-numbers-${sheet.year}.csv"`,
    },
  });
}
