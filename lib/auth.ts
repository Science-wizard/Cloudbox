export const SESSION_COOKIE = "cloudbox_session";

export function expectedSessionToken() {
  return process.env.CLOUDBOX_SESSION_TOKEN ?? "cloudbox-local-session";
}

export function expectedPassword() {
  return process.env.CLOUDBOX_PASSWORD ?? "cloudbox";
}
