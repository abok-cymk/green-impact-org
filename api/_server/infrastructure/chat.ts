// Works with any host that offers an OpenAI-style "chat completions" endpoint.
// Set these three in .env and in the Vercel project settings (no VITE_ prefix, so they stay private).
export const CHAT_API_URL = process.env.CHAT_API_URL ?? "" // e.g. https://<provider>/v1/chat/completions
export const CHAT_API_KEY = process.env.CHAT_API_KEY ?? ""
export const CHAT_MODEL = process.env.CHAT_MODEL ?? "" // the model name exactly as your provider lists Qwen3-8B