/* PS AI Assistant — Gemini-powered chat. The API key stays on the Cloudflare Worker. */
(function () {
  "use strict";
  if (window.__psAssistantLoaded) return;
  window.__psAssistantLoaded = true;
  const style = document.createElement("style");
  style.textContent = \`
    #ps-chat-launcher{position:fixed;right:24px;bottom:24px;z-index:9998;display:flex;align-items:center;gap:11px;border:1px solid rgba(147,197,253,.38);border-radius:999px;padding:10px 17px 10px 11px;background:linear-gradient(135deg,#2563eb,#087eae);color:#fff;font:700 14px/1.2 Inter,system-ui,sans-serif;box-shadow:0 14px 40px rgba(2,8,23,.42),0 0 28px rgba(37,99,235,.24);cursor:pointer;transition:transform .2s,box-shadow .2s}
    #ps-chat-launcher:hover{transform:translateY(-3px);box-shadow:0 18px 48px rgba(2,8,23,.5),0 0 34px rgba(37,99,235,.35)}
    #ps-chat-launcher .ps-bot-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.16);font-size:18px}
    #ps-chat-panel{position:fixed;right:24px;bottom:88px;z-index:9999;width:min(400px,calc(100vw - 28px));height:min(610px,calc(100dvh - 115px));display:none;flex-direction:column;overflow:hidden;border:1px solid rgba(96,165,250,.3);border-radius:22px;background:#081426;color:#eaf2ff;box-shadow:0 28px 90px rgba(0,0,0,.55),0 0 45px rgba(37,99,235,.13);font-family:Inter,system-ui,-apple-system,sans-serif}
    #ps-chat-panel.ps-open{display:flex;animation:psChatIn .22s ease-out}
    @keyframes psChatIn{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
    .ps-chat-head{display:flex;align-items:center;gap:11px;padding:16px 17px;background:linear-gradient(120deg,#102b50,#0b1d35);border-bottom:1px solid rgba(147,197,253,.14)}
    .ps-chat-avatar{display:grid;place-items:center;flex:none;width:42px;height:42px;border-radius:14px;background:linear-gradient(135deg,#2563eb,#06b6d4);color:#fff;font-size:19px;font-weight:800;box-shadow:0 6px 20px rgba(37,99,235,.3)}
    .ps-chat-heading{min-width:0;flex:1}.ps-chat-heading strong{display:block;font-size:14px;letter-spacing:.01em}.ps-chat-heading small{display:flex;align-items:center;gap:6px;margin-top:4px;color:#9eb5d4;font-size:11px}
    .ps-chat-dot{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 9px #34d399}
    .ps-chat-close{width:34px;height:34px;border:1px solid rgba(191,219,254,.15);border-radius:10px;background:rgba(255,255,255,.05);color:#dbeafe;font-size:21px;cursor:pointer}
    .ps-chat-messages{flex:1;overflow-y:auto;padding:17px 14px 12px;scroll-behavior:smooth}
    .ps-chat-row{display:flex;margin:0 0 12px}.ps-chat-row.ps-user{justify-content:flex-end}
    .ps-chat-bubble{max-width:90%;padding:11px 13px;border:1px solid rgba(148,163,184,.13);border-radius:15px 15px 15px 5px;background:#11233c;color:#dce9fa;font-size:13px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere}
    .ps-chat-row.ps-user .ps-chat-bubble{border-color:rgba(96,165,250,.22);border-radius:15px 15px 5px 15px;background:linear-gradient(135deg,#1d4ed8,#075985);color:white}
    .ps-chat-suggestions{display:flex;flex-wrap:wrap;gap:7px;padding:0 14px 12px}
    .ps-chat-suggestions button{padding:7px 10px;border:1px solid rgba(96,165,250,.25);border-radius:999px;background:rgba(37,99,235,.08);color:#bfdbfe;font-size:11px;cursor:pointer}
    .ps-chat-suggestions button:hover{background:rgba(37,99,235,.2)}
    .ps-chat-form{display:flex;gap:8px;padding:12px;border-top:1px solid rgba(148,163,184,.14);background:#0a192c}
    .ps-chat-input{min-width:0;flex:1;height:43px;padding:0 13px;border:1px solid rgba(96,165,250,.24);border-radius:12px;outline:none;background:#071222;color:#f1f5f9;font:13px Inter,system-ui,sans-serif}
    .ps-chat-input:focus{border-color:#60a5fa;box-shadow:0 0 0 3px rgba(59,130,246,.13)}
    .ps-chat-send{width:48px;height:43px;border:0;border-radius:12px;background:linear-gradient(135deg,#2563eb,#0891b2);color:white;font-size:18px;cursor:pointer}
    .ps-chat-send:disabled{opacity:.55;cursor:wait}
    .ps-chat-foot{padding:0 12px 10px;background:#0a192c;color:#7188a8;text-align:center;font-size:9px;line-height:1.4}
    .ps-chat-typing{display:flex;gap:4px;align-items:center;min-height:18px}
    .ps-chat-typing i{width:5px;height:5px;border-radius:50%;background:#93c5fd;animation:psTyping 1s infinite ease-in-out}
    .ps-chat-typing i:nth-child(2){animation-delay:.15s}.ps-chat-typing i:nth-child(3){animation-delay:.3s}
    @keyframes psTyping{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-4px)}}
    @media(max-width:520px){#ps-chat-launcher{right:14px;bottom:15px;padding:9px 13px 9px 9px}#ps-chat-panel{right:10px;bottom:76px;width:calc(100vw - 20px);height:min(650px,calc(100dvh - 95px));border-radius:19px}}
    @media(prefers-reduced-motion:reduce){#ps-chat-panel.ps-open{animation:none}#ps-chat-launcher{transition:none}.ps-chat-typing i{animation:none}}
  \`;
  document.head.appendChild(style);
  const launcher = document.createElement("button");
  launcher.id = "ps-chat-launcher"; launcher.type = "button";
  launcher.setAttribute("aria-label", "Open PS AI Assistant");
  launcher.setAttribute("aria-expanded", "false");
  launcher.innerHTML = '<span class="ps-bot-icon" aria-hidden="true">✦</span><span>Ask PS Assistant</span>';
  const panel = document.createElement("section");
  panel.id = "ps-chat-panel"; panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "PS AI Assistant"); panel.setAttribute("aria-modal", "false");
  panel.innerHTML = \`
    <header class="ps-chat-head"><div class="ps-chat-avatar" aria-hidden="true">PS</div>
      <div class="ps-chat-heading"><strong>PS AI Assistant</strong><small><span class="ps-chat-dot"></span> Powered by Gemini AI</small></div>
      <button class="ps-chat-close" type="button" aria-label="Close chat">×</button></header>
    <div class="ps-chat-messages" aria-live="polite" aria-relevant="additions"></div>
    <div class="ps-chat-suggestions">
      <button type="button" data-question="What finance tools are available on this website?">Explore tools</button>
      <button type="button" data-question="Tell me about Prajwal Shrestha.">About Prajwal</button>
      <button type="button" data-question="How can I prepare for CA exams effectively?">CA study tips</button></div>
    <form class="ps-chat-form"><input class="ps-chat-input" type="text" maxlength="1200" placeholder="Ask me anything..." autocomplete="off" aria-label="Type your question">
      <button class="ps-chat-send" type="submit" aria-label="Send message">➤</button></form>
    <div class="ps-chat-foot">AI can make mistakes · Avoid sharing sensitive personal information</div>\`;
  document.body.append(launcher, panel);
  const messagesEl = panel.querySelector(".ps-chat-messages");
  const form = panel.querySelector(".ps-chat-form");
  const input = panel.querySelector(".ps-chat-input");
  const send = panel.querySelector(".ps-chat-send");
  const close = panel.querySelector(".ps-chat-close");
  const history = [];
  let busy = false;

  function addMessage(text, isUser) {
    const row = document.createElement("div");
    row.className = "ps-chat-row" + (isUser ? " ps-user" : "");
    const bubble = document.createElement("div");
    bubble.className = "ps-chat-bubble";
    bubble.textContent = text;
    row.appendChild(bubble);
    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return row;
  }
  function addTyping() {
    const row = document.createElement("div");
    row.className = "ps-chat-row";
    row.innerHTML = '<div class="ps-chat-bubble ps-chat-typing" aria-label="Assistant is typing"><i></i><i></i><i></i></div>';
    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return row;
  }
  function setBusy(value) {
    busy = value; send.disabled = value; input.disabled = value;
    send.textContent = value ? "…" : "➤";
  }
  async function ask(question) {
    const clean = question.trim();
    if (!clean || busy) return;
    addMessage(clean, true); input.value = ""; setBusy(true);
    const typing = addTyping();
    const nextHistory = history.concat([{ role: "user", content: clean }]).slice(-12);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextHistory })
      });
      const data = await response.json().catch(function () { return {}; });
      if (!response.ok) {
        if (response.status === 429) throw new Error("The free AI request limit has been reached for now. Please wait a little and try again.");
        if (response.status === 503) throw new Error("The AI assistant is not configured yet. Please try again later.");
        throw new Error(data.error || "I couldn't reach the AI service. Please try again.");
      }
      if (!data.reply) throw new Error("The AI returned an empty response. Please try again.");
      history.push({ role: "user", content: clean }, { role: "model", content: data.reply });
      while (history.length > 12) history.shift();
      typing.remove(); addMessage(data.reply, false);
    } catch (error) {
      typing.remove(); addMessage(error.message || "Something went wrong. Please try again.", false);
    } finally {
      setBusy(false); input.focus();
    }
  }
  function openChat() {
    panel.classList.add("ps-open"); launcher.setAttribute("aria-expanded", "true"); input.focus();
    if (!messagesEl.childElementCount) addMessage("Hi! 👋 I'm PS AI Assistant. Ask me about Prajwal, finance concepts, CA preparation, website tools, articles or anything else you'd like to explore.", false);
  }
  function closeChat() {
    panel.classList.remove("ps-open"); launcher.setAttribute("aria-expanded", "false"); launcher.focus();
  }
  launcher.addEventListener("click", function () {
    if (panel.classList.contains("ps-open")) closeChat(); else openChat();
  });
  close.addEventListener("click", closeChat);
  form.addEventListener("submit", function (event) { event.preventDefault(); ask(input.value); });
  panel.querySelectorAll("[data-question]").forEach(function (button) {
    button.addEventListener("click", function () { ask(button.getAttribute("data-question")); });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && panel.classList.contains("ps-open")) closeChat();
  });
})();