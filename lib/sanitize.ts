import sanitizeHtml from 'sanitize-html';
import { SITE_URL } from '@/lib/config';

const allowedTags = [
  'h2', 'h3', 'h4', 'p', 'a', 'ul', 'ol', 'li', 'strong', 'em',
  'blockquote', 'img', 'figure', 'figcaption', 'table', 'thead',
  'tbody', 'tr', 'th', 'td', 'br', 'hr', 'code', 'pre',
];

export function sanitizePostHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags,
    allowedAttributes: {
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height'],
      th: ['colspan', 'rowspan'],
      td: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: (tagName, attributes) => {
        const href = attributes.href;
        let isExternal = false;
        if (href) {
          try {
            isExternal = new URL(href, SITE_URL).origin !== new URL(SITE_URL).origin;
          } catch {
            isExternal = true;
          }
        }
        return {
          tagName,
          attribs: {
            ...attributes,
            ...(isExternal ? { rel: 'noopener noreferrer' } : {}),
          },
        };
      },
    },
  });
}
