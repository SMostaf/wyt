import { handleApiRequest, toResponse, type ApiContext, type RateLimitResult } from "../server/api-handler";
import { EMPTY_STORE, type StoreData } from "../server/store-types";

const STORE_KEY = "store";
const MAX_SUBMISSIONS_PER_HOUR = 8;

export interface Env {
  STORE: KVNamespace;
  ASSETS: Fetcher;
  OPENAI_API_KEY?: string;
}

async function readKvStore(kv: KVNamespace): Promise<StoreData> {
  const raw = await kv.get(STORE_KEY);
  if (!raw) return { ...EMPTY_STORE };
  try {
    const parsed = JSON.parse(raw) as StoreData;
    return {
      boards: Array.isArray(parsed.boards) ? parsed.boards : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      aiThoughts:
        parsed.aiThoughts && typeof parsed.aiThoughts === "object" ? parsed.aiThoughts : {},
    };
  } catch {
    return { ...EMPTY_STORE };
  }
}

async function writeKvStore(kv: KVNamespace, data: StoreData): Promise<void> {
  await kv.put(STORE_KEY, JSON.stringify(data));
}

async function checkRateLimitKv(kv: KVNamespace, ip: string): Promise<RateLimitResult> {
  const key = `rate:${ip}`;
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const raw = await kv.get(key);
  let bucket = raw
    ? (JSON.parse(raw) as { count: number; resetAt: number })
    : { count: 0, resetAt: now + windowMs };
  if (now > bucket.resetAt) bucket = { count: 0, resetAt: now + windowMs };
  const remaining = Math.max(0, MAX_SUBMISSIONS_PER_HOUR - bucket.count);
  return { allowed: bucket.count < MAX_SUBMISSIONS_PER_HOUR, remaining };
}

async function recordSubmissionKv(kv: KVNamespace, ip: string): Promise<void> {
  const key = `rate:${ip}`;
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const raw = await kv.get(key);
  let bucket = raw
    ? (JSON.parse(raw) as { count: number; resetAt: number })
    : { count: 0, resetAt: now + windowMs };
  if (now > bucket.resetAt) bucket = { count: 0, resetAt: now + windowMs };
  bucket.count += 1;
  await kv.put(key, JSON.stringify(bucket), { expirationTtl: 3600 });
}

function clientIp(request: Request): string {
  return request.headers.get("CF-Connecting-IP") ?? "unknown";
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const ip = clientIp(request);
    const ctx: ApiContext = {
      openAiKey: env.OPENAI_API_KEY,
      clientIp: ip,
      readStore: () => readKvStore(env.STORE),
      writeStore: (data) => writeKvStore(env.STORE, data),
      checkRateLimit: () => checkRateLimitKv(env.STORE, ip),
      recordSubmission: () => recordSubmissionKv(env.STORE, ip),
    };

    const apiResult = await handleApiRequest(request, ctx);
    if (apiResult) return toResponse(apiResult);

    return env.ASSETS.fetch(request);
  },
};
