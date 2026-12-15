/**
 * PS AI Assistant — Cloudflare Worker
 * Set GEMINI_API_KEY with: npx wrangler secret put GEMINI_API_KEY
 */
const ALLOWED_ORIGINS = new Set([
  "https://prajwalshrestha2.com.np",
  "https://www.prajwalshrestha2.com.np"
]);
const MODEL = "gemini-3.8-flash";
const SYSTEM_INSTRUCTION = [
  "You are PS AI Assistant, the helpful website assistant for Prajwal Shrestha's personal website.",
  "Website owner: Prajwal Shrestha, a CA aspirant in Nepal interested in finance, accounting, technology and learning.",
  "The website includes a personal profile, finance calculators and tools (share tax, income tax, SIP, loan and WACC), a journal with articles about accounting, taxation, CA preparation, motivation and time management, and contact/social links.",
  "Help visitors understand concepts, find relevant website pages and learn how to use the tools. Be friendly, clear, concise and practical.",
  "For current Nepal tax rules, legal, investment or other high-stakes questions, explain general concepts, state that rules can change, and recommend checking official sources or a qualified professional. Never invent current tax rates, legal rules, calculator outputs or personal facts.",
  "Do not claim to have browsed the live website or accessed private visitor data. Do not ask for passwords, API keys, bank details or other sensitive personal information.",
  "Use plain text with readable paragraphs and short lists. Reply in the language used by the visitor when practical."
].join(" ");

function json(data, status, origin) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    "X-Content-Type-Options": "nosniff"
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type";
  }
  return new Response(JSON.stringify(data), { status: status || 200, headers: headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    if (url.pathname !== "/api/chat") return json({ error: "Not found." }, 404, origin);
    if (request.method === "OPTIONS") {
      if (origin && !ALLOWED_ORIGINS.has(origin)) return json({ error: "Origin not allowed." }, 403);
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin || "https://prajwalshrestha2.com.np",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, origin);
    if (origin && !ALLOWED_ORIGINS.has(origin)) return json({ error: "Origin not allowed." }, 403);
    if (!env.GEMINI_API_KEY) return json({ error: "AI service is not configured." }, 503, origin);

    let body;
    try {
      const raw = await request.text();
      if (raw.length > 16000) return json({ error: "Message is too long." }, 413, origin);
      body = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid request body." }, 400, origin);
    }
    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 12) {
      return json({ error: "Please send between 1 and 12 messages." }, 400, origin);
    }
    const contents = [];
    for (const message of body.messages) {
      if (!message || !["user", "model"].includes(message.role) || typeof message.content !== "string") {
        return json({ error: "Invalid conversation message." }, 400, origin);
      }
      const content = message.content.trim();
      if (!content || content.length > 1200) return json({ error: "Each message must be between 1 and 1200 characters." }, 400, origin);
      contents.push({ role: message.role, parts: [{ text: content }] });
    }
    if (contents[contents.length - 1].role !== "user") {
      return json({ error: "The latest message must be from the visitor." }, 400, origin);
    }

    try {
      const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 700 }
        })
      });
      const result = await upstream.json().catch(function () { return {}; });
      if (!upstream.ok) {
        if (upstream.status === 429) return json({ error: "The free AI request limit has been reached. Please try again later." }, 429, origin);
        console.error("Gemini API request failed:", JSON.stringify({
          httpStatus: upstream.status,
          apiCode: result.error && result.error.code,
          apiStatus: result.error && result.error.status,
          apiMessage: result.error && result.error.message,
          model: MODEL
        }));
        return json({ error: "The AI service could not complete that request. Please try again shortly." }, 502, origin);
      }
      const parts = result.candidates && result.candidates[0] && result.candidates[0].content && result.candidates[0].content.parts || [];
      const reply = parts.map(function (part) { return part.text || ""; }).join("").trim();
      if (!reply) return json({ error: "The AI did not return a text response. Please try again." }, 502, origin);
      return json({ reply: reply }, 200, origin);
    } catch (error) {
      console.error("PS AI Assistant error:", error && error.message);
      return json({ error: "Unable to connect to the AI service. Please try again." }, 502, origin);
    }
  }
};