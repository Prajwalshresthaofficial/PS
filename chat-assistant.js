/* PS Website Assistant — free, rule-based FAQ helper. No API key or paid service. */
(function () {
  "use strict";
  if (window.__psAssistantLoaded) return;
  window.__psAssistantLoaded = true;
  const style = document.createElement("style");
  style.textContent = \`
    #ps-chat-launcher{position:fixed;right:24px;bottom:24px;z-index:9998;display:flex;align-items:center;gap:11px;border:1px solid rgba(147,197,253,.38);border-radius:999px;padding:10px 17px 10px 11px;background:linear-gradient(135deg,#2563eb,#087eae);color:#fff;font:700 14px/1.2 Inter,system-ui,sans-serif;box-shadow:0 14px 40px rgba(2,8,23,.42),0 0 28px rgba(37,99,235,.24);cursor:pointer;transition:transform .2s,box-shadow .2s}
    #ps-chat-launcher:hover{transform:translateY(-3px);box-shadow:0 18px 48px rgba(2,8,23,.5),0 0 34px rgba(37,99,235,.35)}
    #ps-chat-launcher .ps-bot-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.16);font-size:18px}
    #ps-chat-panel{position:fixed;right:24px;bottom:88px;z-index:9999;width:min(390px,calc(100vw - 28px));height:min(570px,calc(100dvh - 115px));display:none;flex-direction:column;overflow:hidden;border:1px solid rgba(96,165,250,.3);border-radius:22px;background:#081426;color:#eaf2ff;box-shadow:0 28px 90px rgba(0,0,0,.55),0 0 45px rgba(37,99,235,.13);font-family:Inter,system-ui,-apple-system,sans-serif}
    #ps-chat-panel.ps-open{display:flex;animation:psChatIn .22s ease-out}
    @keyframes psChatIn{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
    .ps-chat-head{display:flex;align-items:center;gap:11px;padding:16px 17px;background:linear-gradient(120deg,#102b50,#0b1d35);border-bottom:1px solid rgba(147,197,253,.14)}
    .ps-chat-avatar{display:grid;place-items:center;flex:none;width:42px;height:42px;border-radius:14px;background:linear-gradient(135deg,#2563eb,#06b6d4);color:#fff;font-size:19px;font-weight:800;box-shadow:0 6px 20px rgba(37,99,235,.3)}
    .ps-chat-heading{min-width:0;flex:1}.ps-chat-heading strong{display:block;font-size:14px;letter-spacing:.01em}.ps-chat-heading small{display:flex;align-items:center;gap:6px;margin-top:4px;color:#9eb5d4;font-size:11px}
    .ps-chat-dot{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 9px #34d399}
    .ps-chat-close{width:34px;height:34px;border:1px solid rgba(191,219,254,.15);border-radius:10px;background:rgba(255,255,255,.05);color:#dbeafe;font-size:21px;cursor:pointer}
    .ps-chat-messages{flex:1;overflow-y:auto;padding:17px 14px 12px;scroll-behavior:smooth}
    .ps-chat-row{display:flex;margin:0 0 12px}.ps-chat-row.ps-user{justify-content:flex-end}
    .ps-chat-bubble{max-width:88%;padding:11px 13px;border:1px solid rgba(148,163,184,.13);border-radius:15px 15px 15px 5px;background:#11233c;color:#dce9fa;font-size:13px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
    .ps-chat-row.ps-user .ps-chat-bubble{border-color:rgba(96,165,250,.22);border-radius:15px 15px 5px 15px;background:linear-gradient(135deg,#1d4ed8,#075985);color:white}
    .ps-chat-links{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px}
    .ps-chat-links a{display:inline-flex;align-items:center;padding:7px 10px;border:1px solid rgba(96,165,250,.3);border-radius:9px;color:#bfdbfe;text-decoration:none;font-size:11px;font-weight:700}
    .ps-chat-links a:hover{background:rgba(37,99,235,.16)}
    .ps-chat-suggestions{display:flex;flex-wrap:wrap;gap:7px;padding:0 14px 12px}
    .ps-chat-suggestions button{padding:7px 10px;border:1px solid rgba(96,165,250,.25);border-radius:999px;background:rgba(37,99,235,.08);color:#bfdbfe;font-size:11px;cursor:pointer}
    .ps-chat-suggestions button:hover{background:rgba(37,99,235,.2)}
    .ps-chat-form{display:flex;gap:8px;padding:12px;border-top:1px solid rgba(148,163,184,.14);background:#0a192c}
    .ps-chat-input{min-width:0;flex:1;height:43px;padding:0 13px;border:1px solid rgba(96,165,250,.24);border-radius:12px;outline:none;background:#071222;color:#f1f5f9;font:13px Inter,system-ui,sans-serif}
    .ps-chat-input:focus{border-color:#60a5fa;box-shadow:0 0 0 3px rgba(59,130,246,.13)}
    .ps-chat-send{width:44px;height:43px;border:0;border-radius:12px;background:linear-gradient(135deg,#2563eb,#0891b2);color:white;font-size:18px;cursor:pointer}
    .ps-chat-foot{padding:0 12px 10px;background:#0a192c;color:#7188a8;text-align:center;font-size:9px;line-height:1.4}
    @media(max-width:520px){#ps-chat-launcher{right:14px;bottom:15px;padding:9px 13px 9px 9px}#ps-chat-panel{right:10px;bottom:76px;width:calc(100vw - 20px);height:min(610px,calc(100dvh - 95px));border-radius:19px}}
    @media(prefers-reduced-motion:reduce){#ps-chat-panel.ps-open{animation:none}#ps-chat-launcher{transition:none}}
  \`;
  document.head.appendChild(style);
  const launcher = document.createElement("button");
  launcher.id = "ps-chat-launcher"; launcher.type = "button";
  launcher.setAttribute("aria-label", "Open PS website assistant");
  launcher.setAttribute("aria-expanded", "false");
  launcher.innerHTML = '<span class="ps-bot-icon" aria-hidden="true">✦</span><span>Ask PS Assistant</span>';
  const panel = document.createElement("section");
  panel.id = "ps-chat-panel"; panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "PS website assistant"); panel.setAttribute("aria-modal", "false");
  panel.innerHTML = \`
    <header class="ps-chat-head"><div class="ps-chat-avatar" aria-hidden="true">PS</div>
      <div class="ps-chat-heading"><strong>PS Assistant</strong><small><span class="ps-chat-dot"></span> Free website help</small></div>
      <button class="ps-chat-close" type="button" aria-label="Close chat">×</button></header>
    <div class="ps-chat-messages" aria-live="polite" aria-relevant="additions"></div>
    <div class="ps-chat-suggestions">
      <button type="button" data-question="What tools are available?">Explore tools</button>
      <button type="button" data-question="Tell me about Prajwal">About Prajwal</button>
      <button type="button" data-question="How can I contact you?">Contact</button></div>
    <form class="ps-chat-form"><input class="ps-chat-input" type="text" maxlength="300" placeholder="Ask me something..." autocomplete="off" aria-label="Type your question">
      <button class="ps-chat-send" type="submit" aria-label="Send message">➤</button></form>
    <div class="ps-chat-foot">Free instant answers · No sign-in required</div>\`;
  document.body.append(launcher, panel);
  const messages = panel.querySelector(".ps-chat-messages"), form = panel.querySelector(".ps-chat-form");
  const input = panel.querySelector(".ps-chat-input"), close = panel.querySelector(".ps-chat-close");
  const answers = [
    {keys:["tool","calculator","calculators","share","nepse","wacc","sip","loan","income tax","tax calculator"],text:"You can explore the website's free finance tools, including the Share Tax Calculator, Income Tax Calculator, Loan Calculator, SIP Calculator and WACC Calculator.",links:[["Explore all tools","/tools/"],["Share calculator","/share/"],["Income tax","/incometax/"],["Loan calculator","/loan/"],["SIP calculator","/sip/"],["WACC calculator","/wacc/"]]},
    {keys:["about","who is prajwal","prajwal","profile","yourself","owner"],text:"Prajwal Shrestha is a CA aspirant with interests in finance, technology and learning. This website brings together practical financial tools, articles and personal projects.",links:[["About Prajwal","/about/"]]},
    {keys:["blog","article","journal","read","guide"],text:"The Journal features articles about finance, accounting, taxation, CA preparation, motivation and time management.",links:[["Read the journal","/blogs/"],["Personal finance guide","/blogs/personal-finance-tools/"],["Taxation guide","/blogs/taxation-guide/"]]},
    {keys:["contact","email","reach","message","collaborate","hire"],text:"For questions, collaborations or project enquiries, please use the contact page.",links:[["Contact page","/contact/"],["Email Prajwal","mailto:hello@prajwalshrestha2.com.np"]]},
    {keys:["social","linkedin","youtube","github","facebook","instagram"],text:"You can find Prajwal on LinkedIn, YouTube, GitHub and Facebook.",links:[["LinkedIn","https://linkedin.com/in/prajwalshresthaaa"],["YouTube","https://youtube.com/@Prajwalshresthaa"],["GitHub","https://github.com/Prajwalshresthaofficial"],["Facebook","https://facebook.com/prajwal.shrestha.dhoju"]]},
    {keys:["ca","chartered account","accountancy","study","exam","aspirant"],text:"This site includes learning resources and articles for finance learners and CA aspirants. Explore the Journal for study and motivation guides.",links:[["CA and finance articles","/blogs/"],["Explore tools","/tools/"]]},
    {keys:["free","price","cost","pay","payment"],text:"The website's listed calculators and this assistant are free to use. Some external services or third-party links may have their own terms."},
    {keys:["hello","hi","hey","namaste","good morning","good evening"],text:"Hello! 👋 Welcome to Prajwal's website. I can help you find finance tools, blogs, learning resources and contact details. What would you like to explore?"},
    {keys:["thank","thanks"],text:"You're welcome! 😊 Feel free to ask if you need help finding anything else."}
  ];
  function addMessage(text, isUser, links) {
    const row=document.createElement("div"); row.className="ps-chat-row"+(isUser?" ps-user":"");
    const bubble=document.createElement("div"); bubble.className="ps-chat-bubble"; bubble.textContent=text;
    if(links&&links.length){const wrap=document.createElement("div");wrap.className="ps-chat-links";links.forEach(function(item){const a=document.createElement("a");a.href=item[1];a.textContent=item[0]+" ↗";if(/^https?:/.test(item[1])){a.target="_blank";a.rel="noopener noreferrer";}wrap.appendChild(a);});bubble.appendChild(wrap);}
    row.appendChild(bubble);messages.appendChild(row);messages.scrollTop=messages.scrollHeight;
  }
  function getAnswer(question){
    const q=question.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu," ");let best=null,score=0;
    answers.forEach(function(item){let n=0;item.keys.forEach(function(key){if(q.includes(key))n+=key.includes(" ")?3:1;});if(n>score){score=n;best=item;}});
    return best&&score>0?best:{text:"I don't have a prepared answer for that yet. I can help you find the website's finance tools, articles, information about Prajwal or contact details. For a personal or detailed question, please send a message through the Contact page.",links:[["Browse tools","/tools/"],["Read articles","/blogs/"],["Contact Prajwal","/contact/"]]};
  }
  function ask(question){const clean=question.trim();if(!clean)return;addMessage(clean,true);input.value="";const answer=getAnswer(clean);window.setTimeout(function(){addMessage(answer.text,false,answer.links);},180);}
  function openChat(){panel.classList.add("ps-open");launcher.setAttribute("aria-expanded","true");input.focus();if(!messages.childElementCount)addMessage("Hi there! 👋 I'm the PS Assistant. I can point you to Prajwal's finance tools, articles, profile and contact information. How can I help?",false);}
  function closeChat(){panel.classList.remove("ps-open");launcher.setAttribute("aria-expanded","false");launcher.focus();}
  launcher.addEventListener("click",function(){if(panel.classList.contains("ps-open"))closeChat();else openChat();});
  close.addEventListener("click",closeChat);
  form.addEventListener("submit",function(event){event.preventDefault();ask(input.value);});
  panel.querySelectorAll("[data-question]").forEach(function(button){button.addEventListener("click",function(){ask(button.getAttribute("data-question"));});});
  document.addEventListener("keydown",function(event){if(event.key==="Escape"&&panel.classList.contains("ps-open"))closeChat();});
})();