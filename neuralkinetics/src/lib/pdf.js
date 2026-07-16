import * as pdfjs from 'pdfjs-dist';
// Vite-friendly way to load the pdf.js worker (does heavy parsing off the main thread).
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/**
 * Extract plain text from a PDF File (from an <input type="file">).
 * Runs entirely in the browser — the file never leaves the user's device.
 * We send only the extracted text to the backend.
 */
export async function extractPdfText(file) {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buffer }).promise;

  let text = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    // Each page is a list of text fragments; join them with spaces.
    text += content.items.map((item) => item.str).join(' ') + '\n';
  }

  return text.trim();
}
