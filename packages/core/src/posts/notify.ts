import { Resend } from 'resend'

/** Emails the tawk.to ticket address. No post text is sent, and a failure never loses the post. */
export async function alertModerators(postId: string) {
  const to = [process.env.TAWK_TICKET_EMAIL, process.env.NOTIFY_EMAIL].filter((v): v is string => !!v)
  if (!to.length) return console.warn('[alert] no TAWK_TICKET_EMAIL or NOTIFY_EMAIL')
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.MAIL_FROM!,
      to,
      subject: 'GII Blog: a post is waiting for review',
      text: `Post ${postId} is waiting.\n${process.env.BETTER_AUTH_URL}/review`,
    })
    if (error) console.error('[alert]', error.message)
  } catch (error) {
    console.error('[alert]', (error as Error).message)
  }
}
