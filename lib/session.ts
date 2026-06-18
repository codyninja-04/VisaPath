import { randomUUID } from "crypto";

export const SESSION_COOKIE = "visapath_session";

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 365, // a year, so people can revisit their result
};

export function newSessionToken(): string {
  return randomUUID();
}
