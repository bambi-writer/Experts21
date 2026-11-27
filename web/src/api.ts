// Browser-side calls to the Netlify Functions. The browser never sees the API key.

export type ChatTurn = { role: "user" | "assistant"; content: string };
export type Plan = {
  goal: string;
  restatement: string;
  note: string;
  experts: { agent: string; brief: string }[];
};

const PASSWORD_KEY = "experts21.password";

export function getPassword(): string {
  try {
    return localStorage.getItem(PASSWORD_KEY) ?? "";
  } catch {
    return "";
  }
}

export function setPassword(value: string): void {
  try {
    localStorage.setItem(PASSWORD_KEY, value);
  } catch {
    /* storage unavailable; the password is kept for this request only */
  }
}

export class NeedsPasswordError extends Error {}

function headers(): HeadersInit {
  const h: Record<string, string> = { "content-type": "application/json" };
  const pw = getPassword();
  if (pw) h["x-access-password"] = pw;
  return h;
}

async function failure(res: Response): Promise<never> {
  if (res.status === 401) throw new NeedsPasswordError("Password required.");
  let message = `Request failed (${res.status}).`;
  try {
    const data = await res.json();
    if (data?.error) message = data.error;
  } catch {
    if (res.status === 404) message = "The API isn't available. Are you running `netlify dev`, or is the site deployed on Netlify?";
  }
  throw new Error(message);
}

/** POSTs to a streaming endpoint and calls onText for each chunk. Resolves with the full text. */
export async function streamPost(
  url: string,
  body: unknown,
  onText: (full: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch(url, { method: "POST", headers: headers(), body: JSON.stringify(body), signal });
  if (!res.ok || !res.body) return failure(res);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let full = "";
  let error: string | null = null;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx: number;
    while ((idx = buffer.indexOf("\n\n")) !== -1) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 2);
      if (!line.startsWith("data:")) continue;
      const event = JSON.parse(line.slice(5));
      if (event.type === "text") {
        full += event.text;
        onText(full);
      } else if (event.type === "error") {
        error = event.message;
      }
    }
  }
  if (error) {
    const err = new Error(error) as Error & { partial?: string };
    err.partial = full;
    throw err;
  }
  return full;
}

export async function routeQuestion(question: string, everyone: boolean, signal?: AbortSignal): Promise<Plan> {
  const res = await fetch("/api/route", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ question, everyone }),
    signal,
  });
  if (!res.ok) return failure(res);
  return res.json();
}
