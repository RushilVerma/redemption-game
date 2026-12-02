/** Where the resume comes from: the LaTeX file in `public/`, and the PDF `npm run resume:pdf` builds from it. */
import { parseResume } from './latex.ts';
import type { ResumeDocument } from './latex.ts';

export const RESUME_TEX_FILE = 'Rushil_Verma_MLGPU.tex';
export const RESUME_PDF_FILE = 'Rushil_Verma_MLGPU.pdf';

export async function loadResume(): Promise<ResumeDocument> {
  // Revalidate each time, so an edit to the file shows on the next reload.
  const response = await fetch(RESUME_TEX_FILE, { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`Could not load ${RESUME_TEX_FILE} (HTTP ${response.status})`);
  }
  return parseResume(await response.text());
}

/**
 * True only if the server really has the PDF. The status alone is not enough: the dev server answers a
 * missing file with the app's HTML page, which would then be saved under a `.pdf` name.
 */
export async function hasResumePdf(): Promise<boolean> {
  try {
    const response = await fetch(RESUME_PDF_FILE, { method: 'HEAD', cache: 'no-cache' });
    return response.ok && (response.headers.get('content-type') ?? '').includes('application/pdf');
  } catch {
    return false;
  }
}
