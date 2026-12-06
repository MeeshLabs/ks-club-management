import { createHash, randomBytes } from "node:crypto";

/** The token goes in the cookie; only its SHA-256 is stored in the database. */
export const newSessionToken = () => randomBytes(32).toString("base64url");
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
