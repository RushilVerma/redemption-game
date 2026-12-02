import '../resume/resume.css';
import { renderResume } from '../resume/render.ts';
import { RESUME_PDF_FILE, hasResumePdf, loadResume } from '../resume/source.ts';

export interface ResumeView {
  setVisible(visible: boolean): void;
}

async function showResume(sheet: HTMLElement): Promise<void> {
  try {
    const resume = await loadResume();
    renderResume(sheet, resume);
    for (const warning of resume.warnings) {
      console.warn(`Resume source: ${warning}`);
    }
  } catch (error: unknown) {
    console.error('The resume could not be shown:', error);
    const message = document.createElement('p');
    message.className = 'resume-message';
    message.setAttribute('role', 'alert');
    message.textContent = `The resume could not be shown: ${error instanceof Error ? error.message : String(error)}`;
    sheet.replaceChildren(message);
  }
}

async function offerDownload(button: HTMLAnchorElement): Promise<void> {
  if (await hasResumePdf()) {
    button.href = RESUME_PDF_FILE;
    button.hidden = false;
  } else {
    console.warn(`${RESUME_PDF_FILE} is not available, so the download button is hidden. Build it with: npm run resume:pdf`);
  }
}

export function createResumeView(): ResumeView {
  const layer = document.querySelector<HTMLElement>('#resume-layer');
  const sheet = document.querySelector<HTMLElement>('#resume-content');
  if (!layer || !sheet) {
    throw new Error('The resume interface is missing required elements.');
  }

  void showResume(sheet);

  // The round PDF button is optional and stays hidden until it has somewhere to point.
  const download = document.querySelector<HTMLAnchorElement>('#download-resume');
  if (download) {
    void offerDownload(download);
  }

  return {
    setVisible(visible: boolean): void {
      layer.classList.toggle('is-hidden', !visible);
      layer.setAttribute('aria-hidden', String(!visible));
    }
  };
}
