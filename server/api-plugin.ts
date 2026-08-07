import type { Connect } from "vite";
import type { Plugin } from "vite";
import { loadEnv } from "vite";
import { handleApiRequest, toResponse, type ApiContext, type RateLimitResult } from "./api-handler";
import { readStore, writeStore } from "./persistence";

const MAX_SUBMISSIONS_PER_HOUR = 8;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimitMem(ip: string): RateLimitResult {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  let bucket = rateBuckets.get(ip) ?? { count: 0, resetAt: now + windowMs };
  if (now > bucket.resetAt) bucket = { count: 0, resetAt: now + windowMs };
  rateBuckets.set(ip, bucket);
  return {
    allowed: bucket.count < MAX_SUBMISSIONS_PER_HOUR,
    remaining: Math.max(0, MAX_SUBMISSIONS_PER_HOUR - bucket.count),
  };
}

function recordSubmissionMem(ip: string): void {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  let bucket = rateBuckets.get(ip) ?? { count: 0, resetAt: now + windowMs };
  if (now > bucket.resetAt) bucket = { count: 0, resetAt: now + windowMs };
  bucket.count += 1;
  rateBuckets.set(ip, bucket);
}

function clientIp(req: Connect.IncomingMessage): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") return forwarded.split(",")[0]!.trim();
  return req.socket.remoteAddress ?? "unknown";
}

function nodeResponse(res: Connect.ServerResponse, response: Response): void {
  res.statusCode = response.status;
  response.headers.forEach((v, k) => res.setHeader(k, v));
  void response.text().then((t) => res.end(t));
}

export function coolvibesApiPlugin(root: string): Plugin {
  return {
    name: "coolvibes-api",
    configureServer(server) {
      const env = loadEnv(server.config.mode, root, "");
      const openAiKey = env.OPENAI_API_KEY ?? process.env.OPENAI_API_KEY;

      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api/") || !req.method) return next();

        const ip = clientIp(req);
        const ctx: ApiContext = {
          openAiKey,
          clientIp: ip,
          readStore: async () => readStore(root),
          writeStore: async (data) => {
            writeStore(root, data);
          },
          checkRateLimit: async () => checkRateLimitMem(ip),
          recordSubmission: async () => {
            recordSubmissionMem(ip);
          },
        };

        const headers = new Headers();
        for (const [k, v] of Object.entries(req.headers)) {
          if (v) headers.set(k, Array.isArray(v) ? v.join(", ") : v);
        }

        let body: string | undefined;
        if (req.method !== "GET" && req.method !== "HEAD") {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(Buffer.from(chunk));
          if (chunks.length) body = Buffer.concat(chunks).toString("utf8");
        }

        const request = new Request(`http://localhost${req.url}`, {
          method: req.method,
          headers,
          body,
        });

        const result = await handleApiRequest(request, ctx);
        if (!result) return next();
        nodeResponse(res, toResponse(result));
      });
    },
  };
}
