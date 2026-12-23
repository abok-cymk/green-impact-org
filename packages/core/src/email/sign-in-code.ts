import { Resend } from 'resend'

export async function sendSignInCode(email: string, code: string) {
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: process.env.MAIL_FROM!,
    to: email,
    subject: 'Your GII Blog sign-in code',
    text: `Your code is ${code}. It works for 5 minutes. If you did not ask for it, ignore this email.`,
  })
  if (error) throw new Error(error.message)
}
