import type { AiThoughts, AiThoughtsInput } from "../src/lib/ai-thoughts-types";
import { VIBE_POLL_OPTIONS } from "../src/lib/prompts";

const MIN_MESSAGES = 3;

function topAdjectives(messages: AiThoughtsInput["messages"]): string[] {
  const counts = new Map<string, number>();
  for (const m of messages) {
    if (m.kind !== "adjective") continue;
    counts.set(m.value, (counts.get(m.value) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);
}

function topPollLabel(messages: AiThoughtsInput["messages"]): string | null {
  const counts = new Map<string, number>();
  for (const m of messages) {
    if (m.kind !== "vibe_poll" || !m.pollOption) continue;
    counts.set(m.pollOption, (counts.get(m.pollOption) ?? 0) + 1);
  }
  if (counts.size === 0) return null;
  const [option] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]!;
  return VIBE_POLL_OPTIONS.find((o) => o.id === option)?.label ?? null;
}

function sampleLines(messages: AiThoughtsInput["messages"], kind: string, n: number): string[] {
  return messages.filter((m) => m.kind === kind).map((m) => m.value).slice(-n);
}

export function generateTemplateThoughts(input: AiThoughtsInput): AiThoughts {
  const { displayName, messages } = input;
  const adjectives = topAdjectives(messages);
  const poll = topPollLabel(messages);
  const appreciations = sampleLines(messages, "appreciation", 2);
  const guesses = messages.filter((m) => m.kind.startsWith("guess_")).map((m) => m.value).slice(-2);
  const count = messages.length;

  const adjPhrase =
    adjectives.length >= 2
      ? `${adjectives[0]} and ${adjectives[1]}`
      : adjectives[0] ?? "uniquely you";

  const headline = poll
    ? `${displayName}: ${poll} energy, ${adjPhrase} at the core.`
    : `You're ${adjPhrase} — and your people notice.`;

  const portraitParts = [
    `I read ${count} signals from people who know ${displayName}.`,
    adjectives.length
      ? `The words that keep showing up: ${adjectives.join(", ")}.`
      : null,
    appreciations[0] ? `Someone wrote: "${appreciations[0]}."` : null,
    appreciations[1] ? `Another said: "${appreciations[1]}."` : null,
    guesses[0] ? `There's a playful read that you're "${guesses[0]}."` : null,
    poll
      ? `The vibe poll clusters around ${poll} — high warmth, high personality, probably the friend who makes ordinary nights feel like a scene.`
      : `Net impression: loyal, expressive, and more main-character than you probably admit.`,
    `My honest take: ${displayName} reads as someone people feel safe hyping up — which usually means you've earned it.`,
  ].filter(Boolean);

  const traits = [
    ...adjectives.slice(0, 3),
    poll ?? "Magnetic",
    appreciations.length ? "Deeply appreciated" : "Memorable",
  ].slice(0, 5);

  const vibeLabel = poll ? `${poll} ✨` : `${adjectives[0] ?? "Main character"} energy`;

  const shareText = [
    `What my AI thinks of ${displayName} 🤖✨`,
    headline,
    traits.slice(0, 3).join(" · "),
    `${count} friends trained this read`,
    "Get yours →",
  ].join("\n");

  return {
    headline,
    portrait: portraitParts.join(" "),
    traits,
    vibeLabel,
    shareText,
    generatedAt: new Date().toISOString(),
    source: "template",
    inputCount: count,
  };
}

async function generateOpenAiThoughts(
  input: AiThoughtsInput,
  apiKey: string,
): Promise<AiThoughts | null> {
  const payload = {
    adjectives: topAdjectives(input.messages),
    appreciations: sampleLines(input.messages, "appreciation", 4),
    guesses: input.messages.filter((m) => m.kind.startsWith("guess_")).map((m) => m.value).slice(-4),
    polls: input.messages.filter((m) => m.kind === "vibe_poll").map((m) => m.value),
    count: input.messages.length,
  };

  const prompt = `You are a warm, witty AI synthesizing what friends said about ${input.displayName}.
Use ONLY the data below. Be flattering, specific, playful — never cruel or medical. Not a horoscope; sound like a smart friend who read every response.

Data: ${JSON.stringify(payload)}

Return JSON only:
{
  "headline": "one punchy line",
  "portrait": "2-3 sentences weaving the friend inputs together",
  "traits": ["3-5 short traits"],
  "vibeLabel": "short vibe archetype with emoji",
  "shareText": "4-line shareable blurb for Instagram story"
}`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      temperature: 0.85,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) return null;

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Omit<AiThoughts, "generatedAt" | "source" | "inputCount">;
    return {
      headline: parsed.headline,
      portrait: parsed.portrait,
      traits: parsed.traits,
      vibeLabel: parsed.vibeLabel,
      shareText: parsed.shareText,
      generatedAt: new Date().toISOString(),
      source: "openai",
      inputCount: input.messages.length,
    };
  } catch {
    return null;
  }
}

export async function generateAiThoughts(
  input: AiThoughtsInput,
  apiKey?: string,
): Promise<AiThoughts> {
  if (input.messages.length < MIN_MESSAGES) {
    throw new Error(`Need at least ${MIN_MESSAGES} friend responses`);
  }

  if (apiKey?.trim()) {
    const ai = await generateOpenAiThoughts(input, apiKey.trim());
    if (ai) return ai;
  }

  return generateTemplateThoughts(input);
}

export { MIN_MESSAGES };
