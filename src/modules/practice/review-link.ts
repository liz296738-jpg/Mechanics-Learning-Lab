// IDs identify this browser's attempts. Responses and marks stay off the URL.
export function reviewHref(id: string) {
  return "/review?id=" + encodeURIComponent(id);
}
