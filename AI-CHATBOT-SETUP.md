# PS AI Assistant — Gemini setup

The website chat widget uses Google's Gemini API through a Cloudflare Worker. The browser never receives the Gemini API key.

## 1. Create a Gemini API key

1. Open [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Create or select a project and create an API key.
3. Check that the project has access to the Gemini free tier and the \`gemini-3.8-flash\` model.
4. Keep the key private. Do not paste it into website JavaScript or commit it to GitHub.

Free-tier availability and request limits are controlled by Google and can change. Google may use content submitted on the free tier to improve its products; avoid sending private or sensitive information.

## 2. Deploy the Cloudflare Worker

This repository includes the Worker in \`cloudflare-worker/\`.

1. Install Node.js if it is not already installed.
2. Open a terminal in the repository's \`cloudflare-worker\` folder.
3. Run \`npx wrangler login\` and authorize your Cloudflare account.
4. Add the Gemini key as an encrypted Worker secret:

   \`\`\`bash
   npx wrangler secret put GEMINI_API_KEY
   \`\`\`

   Paste the key when prompted. Do not add it to a file.

5. Deploy the Worker:

   \`\`\`bash
   npx wrangler deploy
   \`\`\`

The included \`wrangler.toml\` routes requests for \`https://prajwalshrestha2.com.np/api/*\` to this Worker. Your domain must be active in the same Cloudflare account and the DNS record must be proxied through Cloudflare.

## 3. Test the chatbot

Open [https://prajwalshrestha2.com.np](https://prajwalshrestha2.com.np), refresh the page, open **Ask PS Assistant**, and send a question. The widget sends requests to \`/api/chat\`.

If the Worker deployment reports that the zone or route cannot be found, check that the domain is added to the Cloudflare account and DNS proxying is enabled. If the site is served only by GitHub Pages without Cloudflare proxying, the Worker route will not run until the domain's traffic is routed through Cloudflare.

## Security and limits

- The Gemini key is stored as a Cloudflare Worker secret, never in the public repository.
- The Worker only accepts requests from the website's HTTPS origins.
- Request payloads, message counts and message lengths are validated.
- The browser keeps conversation history in memory for the current chat only.
- Gemini free-tier rate limits apply. If Google returns a quota error, the chat displays a retry-later message.
- The assistant can make mistakes. Verify current tax, legal and investment information with official sources or qualified professionals.