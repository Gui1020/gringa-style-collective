import { describe, expect, it } from "vitest";
import { csvCell, newsletterCsv } from "@/lib/csv";

describe("spreadsheet-safe newsletter export", () => {
  it.each(["=1+1", "+test@example.com", "-1+1", "@SUM(1)", " \t=1+1", "\ttext", "\rtext", "\ntext"])(
    "neutralizes the unsafe prefix in %j", (value) => {
      expect(csvCell(value)).toBe(`"'${value}"`);
    },
  );

  it("keeps embedded delimiters and quotes in one literal cell", () => {
    expect(csvCell('person,"=1+1"@example.com')).toBe('"person,""=1+1""@example.com"');
    expect(csvCell("person\n@example.com")).toBe('"person\n@example.com"');
  });

  it("preserves normal emails and dates while protecting stored malicious emails", () => {
    expect(newsletterCsv([
      { email: "person@example.com", created_at: "2026-12-12T00:00:00Z" },
      { email: "+formula@example.com", created_at: "2026-12-12T01:00:00Z" },
    ])).toBe('"email","data"\r\n"person@example.com","2026-12-12T00:00:00Z"\r\n"\'+formula@example.com","2026-12-12T01:00:00Z"');
  });
});