export const site = {
  name: "K57Forge",
  tagline: "Discover. Customize. Build.",
  description:
    "An open-source library of experimental interface parts. Preview them live, change them in the Studio, and take the source with you.",
  repository: "https://github.com/MinhPhuongK57/K57Forge",
  /** Set NEXT_PUBLIC_SITE_URL when you host your own copy. Vercel fills in its own URL. */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
};
