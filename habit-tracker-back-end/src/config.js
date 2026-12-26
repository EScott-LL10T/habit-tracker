import "dotenv/config";

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function parseCookieSameSite(value, isProduction) {
  if (!value) {
    return isProduction ? "none" : "lax";
  }
  const normalized = value.trim().toLowerCase();
  if (normalized === "lax" || normalized === "strict" || normalized === "none") {
    return normalized;
  }
  throw new Error(
    `Invalid COOKIE_SAME_SITE value: "${value}" (expected "lax", "strict", or "none")`
  );
}

const isProduction = process.env.NODE_ENV === "production";

export const config = {
  port: Number(process.env.PORT) || 4000,
  clientOrigins: (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean),
  databaseUrl: required("DATABASE_URL"),
  isProduction,
  auth: {
    jwtSecret: required("JWT_SECRET"),
    tokenTtlSeconds: 60 * 60 * 24 * 7, // 7 days
    cookieName: "token",
    cookieSameSite: parseCookieSameSite(process.env.COOKIE_SAME_SITE, isProduction),
  },
};
