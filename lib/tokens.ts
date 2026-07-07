import { randomBytes } from "crypto";

export function generateAccessToken(): string {
  return randomBytes(24).toString("hex");
}
