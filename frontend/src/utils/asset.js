/** Resolves a file in the public folder, also when the app is served from a sub-path. */
export function asset(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}
