import type { ResumeData, ResumeExperience } from '../portfolio/portfolio-data.ts';

export interface ResumeView {
  setVisible(visible: boolean): void;
}

function appendTextElement<K extends keyof HTMLElementTagNameMap>(parent: HTMLElement, tagName: K, text: string, className?: string): HTMLElementTagNameMap[K] {
  const element = document.createElement(tagName);
  element.textContent = text;
  if (className) {
    element.className = className;
  }
  parent.append(element);
  return element;
}

function appendExternalLink(parent: HTMLElement, href: string, text: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.textContent = text;
  link.target = '_blank';
  link.rel = 'noreferrer';
  parent.append(link);
}

function appendExperience(parent: HTMLElement, experience: ResumeExperience): void {
  const article = document.createElement('article');
  article.className = 'resume-experience';

  const header = document.createElement('div');
  header.className = 'resume-experience-header';
  appendTextElement(header, 'h3', experience.organization);
  appendTextElement(header, 'p', experience.period, 'resume-period');
  article.append(header);

  const subheader = document.createElement('div');
  subheader.className = 'resume-experience-subheader';
  appendTextElement(subheader, 'p', experience.role, 'resume-role');
  appendTextElement(subheader, 'p', experience.location, 'resume-location');
  article.append(subheader);

  appendTextElement(article, 'p', experience.focus, 'resume-focus');
  const list = document.createElement('ul');
  list.className = 'resume-highlights';
  for (const highlight of experience.highlights) {
    appendTextElement(list, 'li', highlight);
  }
  article.append(list);
  parent.append(article);
}

export function createResumeView(data: ResumeData): ResumeView {
  const layer = document.querySelector<HTMLElement>('#resume-layer');
  const content = document.querySelector<HTMLElement>('#resume-content');
  if (!layer || !content) {
    throw new Error('The resume interface is missing required elements.');
  }

  // The round PDF button is optional and stays hidden until it has somewhere to point.
  const download = document.querySelector<HTMLAnchorElement>('#download-resume');
  if (download) {
    download.href = data.pdfPath;
    download.hidden = false;
  }

  appendTextElement(content, 'h1', data.name, 'resume-name');
  const contacts = document.createElement('p');
  contacts.className = 'resume-contacts';
  contacts.append(data.location, ' · ');
  appendExternalLink(contacts, `mailto:${data.email}`, data.email);
  contacts.append(' · ');
  appendExternalLink(contacts, `tel:${data.phone.replaceAll(' ', '')}`, data.phone);
  contacts.append(' · ');
  appendExternalLink(contacts, data.githubUrl, 'GitHub');
  contacts.append(' · ');
  appendExternalLink(contacts, data.linkedinUrl, 'LinkedIn');
  content.append(contacts);
  appendTextElement(content, 'h2', 'Profile');
  appendTextElement(content, 'p', data.summary);
  appendTextElement(content, 'h2', 'Experience');
  for (const experience of data.experience) {
    appendExperience(content, experience);
  }
  appendTextElement(content, 'h2', 'Skills');
  const skillList = document.createElement('dl');
  skillList.className = 'resume-skills';
  for (const skill of data.skills) {
    appendTextElement(skillList, 'dt', skill.label);
    appendTextElement(skillList, 'dd', skill.values);
  }
  content.append(skillList);
  appendTextElement(content, 'h2', 'Education');
  appendTextElement(content, 'h3', data.education.institution);
  appendTextElement(content, 'p', `${data.education.degree} · ${data.education.period}`, 'resume-meta');
  appendTextElement(content, 'p', data.education.detail);
  appendTextElement(content, 'h2', 'Awards');
  const awardList = document.createElement('ul');
  for (const award of data.awards) {
    appendTextElement(awardList, 'li', award);
  }
  content.append(awardList);
  return {
    setVisible(visible: boolean): void {
      layer.classList.toggle('is-hidden', !visible);
      layer.setAttribute('aria-hidden', String(!visible));
    }
  };
}
