import { defineAction, ActionError, type ActionAPIContext } from 'astro:actions';
import { z } from 'astro/zod';
import { env } from 'cloudflare:workers';

type Env = {
  EMAIL: {
    send(message: {
      from: string | { email: string; name?: string };
      to: string;
      replyTo?: string;
      subject: string;
      text: string;
    }): Promise<{ messageId: string }>;
  };
  TURNSTILE_SECRET_KEY: string;
  CONTACT_TO: string;
  CONTACT_FROM: string;
};

async function verifyTurnstile(token: string, secret: string, ip: string | null) {
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  const outcome = (await res.json()) as { success: boolean };
  return outcome.success;
}

export const contactInput = z.object({
  fullName: z.string().trim().min(2).max(200).regex(/^[^\r\n]*$/),
  businessName: z.string().trim().min(2).max(200),
  email: z.email().trim().max(320),
  website: z.url().trim().max(500),
  topic: z.string().trim().min(1).max(5000),
  botField: z.string().optional(),
  'cf-turnstile-response': z.string().min(1, 'Please complete the verification.'),
});

// Exported so tests can call it without Astro's request plumbing.
export async function contactHandler(
  input: z.infer<typeof contactInput>,
  context: Pick<ActionAPIContext, 'request'>,
) {
  // Honeypot: pretend success so bots learn nothing.
  if (input.botField) return { ok: true };

  const e = env as unknown as Env;
  if (!e.TURNSTILE_SECRET_KEY || !e.CONTACT_TO) {
    throw new ActionError({ code: 'INTERNAL_SERVER_ERROR', message: 'The form is not configured yet.' });
  }

  const ip = context.request.headers.get('CF-Connecting-IP');
  const human = await verifyTurnstile(input['cf-turnstile-response'], e.TURNSTILE_SECRET_KEY, ip);
  if (!human) {
    throw new ActionError({ code: 'FORBIDDEN', message: 'Verification failed. Please try again.' });
  }

  await e.EMAIL.send({
    from: { email: e.CONTACT_FROM, name: 'Everything is Grace website' },
    to: e.CONTACT_TO,
    replyTo: input.email,
    subject: `Podcast guest inquiry: ${input.fullName}`,
    text: [
      `Name: ${input.fullName}`,
      `Business: ${input.businessName}`,
      `Email: ${input.email}`,
      `Website: ${input.website}`,
      '',
      'Topic of discussion:',
      input.topic,
    ].join('\n'),
  });

  return { ok: true };
}

export const server = {
  contact: defineAction({ accept: 'form', input: contactInput, handler: contactHandler }),
};
