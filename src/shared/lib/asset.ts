/**
 * Path to a file in /public that works both locally ("/") and on GitHub Pages ("/Portfolio-/").
 * Always use this instead of writing "/me/…" by hand.
 */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;

export const PHOTO = {
  avatar: asset("me/avatar.webp"),
  portrait: asset("me/portrait.webp"),
  /** background removed, transparent — sits on the site theme instead of a street */
  cutout: asset("me/portrait-cutout.webp"),
};
