/**
 * Generates an SEO-friendly URL slug from a title string
 * @param {string} title 
 * @returns {string} slug
 */
export const generateSlug = (title) => {
  const baseSlug = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const uniqueSuffix = Math.floor(1000 + Math.random() * 9000);
  return `${baseSlug}-${uniqueSuffix}`;
};
