const MONTHS: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12
};

function formatYmd(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const fullYear = year < 100 ? 2000 + year : year;
  if (fullYear < 2000 || fullYear > 2100) return null;
  const d = new Date(fullYear, month - 1, day);
  if (d.getFullYear() !== fullYear || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null;
  }
  return `${fullYear}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function lastDayOfMonth(year: number, month: number): number {
  const fullYear = year < 100 ? 2000 + year : year;
  return new Date(fullYear, month, 0).getDate();
}

/**
 * Extracts a clean YYYY-MM-DD expiry date from printed label text.
 * Supports: "EXP 08/2027", "USE BY 15.03.2026", "AUG 27", "2027-01-31", "08/27", "15-03-26".
 */
export function parseExpiryText(input: string): string | null {
  const text = input.trim();
  if (!text) return null;

  // YYYY-MM-DD or YYYY/MM/DD
  let m = /\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/.exec(text);
  if (m) return formatYmd(Number(m[1]), Number(m[2]), Number(m[3]));

  // DD/MM/YYYY or DD-MM-YY
  m = /\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/.exec(text);
  if (m) return formatYmd(Number(m[3]), Number(m[2]), Number(m[1]));

  // MM/YYYY or MM/YY (uses last day of month)
  m = /\b(\d{1,2})[-/.](\d{2,4})\b/.exec(text);
  if (m) {
    const month = Number(m[1]);
    const year = Number(m[2]);
    if (month >= 1 && month <= 12) {
      return formatYmd(year, month, lastDayOfMonth(year, month));
    }
  }

  // DD MMM YYYY (e.g. "15 AUG 2027")
  m = /\b(\d{1,2})\s+([a-zA-Z]{3,9})\s+(\d{2,4})\b/.exec(text);
  if (m && MONTHS[m[2].toLowerCase()]) {
    return formatYmd(Number(m[3]), MONTHS[m[2].toLowerCase()], Number(m[1]));
  }

  // MMM YYYY or MMM YY (e.g. "AUG 2027" / "NOV 27")
  m = /\b([a-zA-Z]{3,9})[\s/-]+(\d{2,4})\b/.exec(text);
  if (m && MONTHS[m[1].toLowerCase()]) {
    const month = MONTHS[m[1].toLowerCase()];
    const year = Number(m[2]);
    return formatYmd(year, month, lastDayOfMonth(year, month));
  }

  return null;
}
