import { createAuth } from '@gii/core/auth'

export const auth = createAuth(async (email, code) => {
  if (import.meta.env.DEV) console.log(`[dev] code for ${email}: ${code}`)
  else throw new Error('Email sender not wired yet')
})