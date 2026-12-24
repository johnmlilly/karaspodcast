import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { contactHandler, contactInput } from './index';

const valid = {
  fullName: 'Jane Doe',
  businessName: 'Jane Co',
  email: 'jane@example.com',
  website: 'https://example.com',
  topic: 'Finding grace\nin small things',
  'cf-turnstile-response': 'token',
};

const send = vi.fn();
// Stands in for Turnstile, so no test reaches the network.
const fetchMock = vi.fn();
const bindings = env as unknown as Record<string, unknown>;
const context = {
  request: new Request('https://example.com', { headers: { 'CF-Connecting-IP': '203.0.113.7' } }),
};

beforeEach(() => {
  Object.assign(bindings, {
    EMAIL: { send },
    TURNSTILE_SECRET_KEY: 'secret',
    CONTACT_TO: 'inbox@example.com',
    CONTACT_FROM: 'podcast@example.com',
  });
  send.mockReset().mockResolvedValue({ messageId: '1' });
  fetchMock.mockReset().mockResolvedValue(Response.json({ success: true }));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

describe('contactInput', () => {
  it('accepts a complete form and trims it', () => {
    expect(contactInput.parse({ ...valid, fullName: '  Jane Doe ' }).fullName).toBe('Jane Doe');
  });

  it.each([
    ['a missing name', { fullName: undefined }],
    ['a blank name', { fullName: '   ' }],
    ['a line break in the name (goes in the subject)', { fullName: 'Jane\r\nBcc: x@example.com' }],
    ['a bad email', { email: 'jane' }],
    ['a website without a scheme', { website: 'example.com' }],
    ['a blank topic', { topic: ' ' }],
    ['an oversized topic', { topic: 'a'.repeat(5001) }],
    ['a missing Turnstile token', { 'cf-turnstile-response': '' }],
  ])('rejects %s', (_name, change) => {
    expect(contactInput.safeParse({ ...valid, ...change }).success).toBe(false);
  });
});

describe('contactHandler', () => {
  it('verifies the visitor, then emails the inquiry', async () => {
    await expect(contactHandler(valid, context)).resolves.toEqual({ ok: true });

    const body = fetchMock.mock.calls[0][1].body as FormData;
    expect(Object.fromEntries(body)).toEqual({
      secret: 'secret',
      response: 'token',
      remoteip: '203.0.113.7',
    });
    expect(send).toHaveBeenCalledExactlyOnceWith({
      from: { email: 'podcast@example.com', name: 'Everything is Grace website' },
      to: 'inbox@example.com',
      replyTo: 'jane@example.com',
      subject: 'Podcast guest inquiry: Jane Doe',
      text: [
        'Name: Jane Doe',
        'Business: Jane Co',
        'Email: jane@example.com',
        'Website: https://example.com',
        '',
        'Topic of discussion:',
        'Finding grace\nin small things',
      ].join('\n'),
    });
  });

  it('pretends to succeed when the honeypot is filled, without sending', async () => {
    await expect(contactHandler({ ...valid, botField: 'x' }, context)).resolves.toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it('sends nothing when Turnstile rejects the visitor', async () => {
    fetchMock.mockResolvedValue(Response.json({ success: false }));
    await expect(contactHandler(valid, context)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    expect(send).not.toHaveBeenCalled();
  });

  it.each(['TURNSTILE_SECRET_KEY', 'CONTACT_TO'])('fails when %s is not set', async (key) => {
    delete bindings[key];
    await expect(contactHandler(valid, context)).rejects.toMatchObject({
      code: 'INTERNAL_SERVER_ERROR',
    });
    expect(send).not.toHaveBeenCalled();
  });

  it('reports a failed send instead of claiming success', async () => {
    send.mockRejectedValue(new Error('mail down'));
    await expect(contactHandler(valid, context)).rejects.toThrow('mail down');
  });
});
