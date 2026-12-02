// The public address of the site. Set SITE_URL in production; Netlify also
// provides URL at build time.
export const siteUrl = process.env.SITE_URL ?? process.env.URL ?? "http://localhost:3000";
