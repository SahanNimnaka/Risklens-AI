import { describe, expect, it } from "vitest";

import { toCsv, type CsvValue } from "./csv";

const cell = (value: CsvValue) =>
  toCsv([value], [{ header: "h", value: (row) => row }]).split("\r\n")[1];

describe("toCsv", () => {
  it("writes a header and one line per row", () => {
    const rows = [
      { ref: "A", count: 2 },
      { ref: "B", count: 0 },
    ];
    expect(
      toCsv(rows, [
        { header: "Reference", value: (row) => row.ref },
        { header: "Count", value: (row) => row.count },
      ]),
    ).toBe("Reference,Count\r\nA,2\r\nB,0");
  });

  it("quotes commas, quotes and line breaks", () => {
    expect(cell("a,b")).toBe('"a,b"');
    expect(cell('say "hi"')).toBe('"say ""hi"""');
    expect(cell("a\r\nb".replace("\r\n", "\n"))).toBe('"a\nb"');
  });

  it("neutralises spreadsheet formulas but keeps negative numbers", () => {
    expect(cell("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(cell("@cmd")).toBe("'@cmd");
    expect(cell(-5)).toBe("-5");
  });

  it("writes missing values as empty cells", () => {
    expect(cell(null)).toBe("");
    expect(cell(undefined)).toBe("");
    expect(cell(false)).toBe("false");
  });
});
