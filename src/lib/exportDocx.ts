import {
  Document,
  Packer,
  Paragraph,
  ImageRun,
  PageOrientation,
} from "docx";

// A4 at 96dpi: 794 x 1123 px. In DOCX, 1 inch = 914400 EMU and A4 = 8.27" x 11.69".
// Page size in twentieths of a point (DXA): A4 = 11906 x 16838.
const A4_W_DXA = 11906;
const A4_H_DXA = 16838;

// Image size in pixels for docx ImageRun.transformation (docx converts px -> EMU).
// Fill the full A4 page edge-to-edge (no margins) so the DOCX visually matches the PDF.
const IMG_W_PX = 794;
const IMG_H_PX = 1123;

async function dataUrlToUint8(dataUrl: string): Promise<Uint8Array> {
  const res = await fetch(dataUrl);
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Build a DOCX where each provided PNG data URL becomes one full A4 page,
 * matching the PDF export pixel-for-pixel.
 */
export async function buildDocxFromPageImages(pageDataUrls: string[]): Promise<Blob> {
  const children: Paragraph[] = [];
  for (let i = 0; i < pageDataUrls.length; i++) {
    const bytes = await dataUrlToUint8(pageDataUrls[i]);
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 0, line: 240 },
        children: [
          new ImageRun({
            type: "png",
            data: bytes,
            transformation: { width: IMG_W_PX, height: IMG_H_PX },
            altText: {
              title: `Resume page ${i + 1}`,
              description: `Resume page ${i + 1}`,
              name: `page-${i + 1}`,
            },
          }),
        ],
        pageBreakBefore: i > 0,
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: A4_W_DXA, height: A4_H_DXA, orientation: PageOrientation.PORTRAIT },
            margin: { top: 0, right: 0, bottom: 0, left: 0, header: 0, footer: 0, gutter: 0 },
          },
        },
        children,
      },
    ],
  });

  return await Packer.toBlob(doc);
}
