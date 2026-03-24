export function getPublicProfileUrl(token) {
  if (!token || typeof window === "undefined") return "";
  return `${window.location.origin}/p/${token}`;
}
