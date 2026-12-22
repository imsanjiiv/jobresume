import { describe, expect, it } from "vitest";
import { looksLikeType } from "@/lib/resumeParser";

const bytes = (text: string) => new TextEncoder().encode(text);

describe("upload file check", () => {
  it("accepts a real PDF header and rejects a renamed text file", () => {
    expect(looksLikeType(bytes("%PDF-1.7\n..."), "pdf")).toBe(true);
    expect(looksLikeType(bytes("this is not a pdf"), "pdf")).toBe(false);
  });
  it("accepts a zip-based Word file and rejects anything else", () => {
    expect(looksLikeType(bytes("PK\u0003\u0004rest"), "docx")).toBe(true);
    expect(looksLikeType(bytes("<html>"), "docx")).toBe(false);
  });
});
