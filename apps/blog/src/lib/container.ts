import { createAuth } from '@gii/core/auth'
import { sendSignInCode } from '@gii/core/email'

const build = () => createAuth(async (email, code) => {
  if (import.meta.env.DEV) console.log(`[dev] code for ${email}: ${code}`)
  else await sendSignInCode(email, code)
})

let instance: ReturnType<typeof build>
// Built on first request, so a build does not need database credentials.
export const getAuth = () => (instance ??= build())
