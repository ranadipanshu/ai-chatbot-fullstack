# AI Chatbot — React + Tailwind + Gemini

## Setup

```bash
npm install
```

Create a `.env` file (copy `.env.example`) and add your Gemini API key:

```
VITE_GEMINI_API_KEY=your_real_key_here
```

Get a key from https://aistudio.google.com/app/apikey

Then run:

```bash
npm run dev
```

Open the link it shows (usually http://localhost:5173) in your browser.

## Important — API key security

This calls Gemini directly from the browser, so the key is visible in
dev tools. Fine for learning/local use. Before deploying publicly, move
the API call to a small backend so the key isn't exposed.
