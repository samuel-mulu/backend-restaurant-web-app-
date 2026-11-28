import cors from "cors";
import { env } from "./env";

const normalizeOrigin = (origin: string) =>
  origin.toLowerCase().replace(/\/$/, "");

// Development keeps local defaults. Production uses only configured origins.
const allowedOrigins = Array.from(
  new Set(
    [
      ...(env.isProd
        ? []
        : ["http://localhost:3000", "http://localhost:5000"]),
      ...env.corsOrigins,
    ]
      .filter((domain): domain is string => Boolean(domain))
      .map(normalizeOrigin)
  )
);

const isDevelopment = !env.isProd;
const shouldAllowAll = isDevelopment;

console.log("Allowed CORS origins:", allowedOrigins);

export const corsOptions = cors({
  origin: (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void
  ) => {
    if (shouldAllowAll) {
      return callback(null, true);
    }

    // Allow non-browser clients (Postman, mobile apps, server-to-server)
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = normalizeOrigin(origin);

    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    const isSubdomain = allowedOrigins.some((domain) =>
      normalizedOrigin.endsWith(`.${domain}`)
    );

    if (isSubdomain) {
      return callback(null, true);
    }

    console.warn(`CORS blocked: ${origin}`);
    console.warn(`Allowed origins: ${allowedOrigins.join(", ")}`);

    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },

  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  exposedHeaders: ["Set-Cookie", "Authorization"],
  optionsSuccessStatus: 204,
  preflightContinue: false,
});
