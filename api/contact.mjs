// Vercel function. Receives the website enquiry form and emails it to
// Maser Construction through Resend. Setup steps are in README.txt.
// Settings (Vercel > Project > Settings > Environment Variables):
//   RESEND_API_KEY   required
//   CONTACT_TO       optional, defaults to contact@maserconstruction.com
//   CONTACT_FROM     optional, use once maserconstruction.com is verified in Resend

const MAX_FILES = 5;
const MAX_BYTES = 4 * 1024 * 1024; // Vercel accepts requests up to 4.5 MB
const TYPES = {
  pdf: 'application/pdf', dwg: 'application/octet-stream', jpg: 'image/jpeg',
  jpeg: 'image/jpeg', png: 'image/png', heic: 'image/heic'
};

const line = (v, max) => String(v || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);

function reply(request, status, message) {
  const ok = status === 200;
  if ((request.headers.get('Accept') || '').includes('application/json')) {
    return Response.json({ ok, message }, { status, headers: { 'Cache-Control': 'no-store' } });
  }
  // Shown only when the visitor's browser has JavaScript turned off.
  return new Response(`<!DOCTYPE html><html lang="en-CA"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${ok ? 'Message sent' : 'Message not sent'} | Maser Construction</title><link rel="stylesheet" href="/assets/style.css"><main class="wrap"><h1>${ok ? 'Message sent' : 'Message not sent'}</h1><p>${message}</p><p>Phone 778-803-5408 or email contact@maserconstruction.com.</p><p><a href="/contact/">Back to the contact page</a></p></main></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export async function POST(request) {
  const env = process.env;
  const origin = request.headers.get('Origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== host)) return reply(request, 403, 'This form only works from our website.');
  // Leave room for the text fields and form wrapping around the files.
  if (Number(request.headers.get('Content-Length') || 0) > MAX_BYTES + 262144) return reply(request, 413, 'Those files are too large. The limit is 4 MB in total.');

  let data;
  try { data = await request.formData(); } catch { return reply(request, 400, 'We could not read the form. Please try again.'); }

  // Hidden field that people never see. Bots that fill it in are ignored.
  if (data.get('website')) return reply(request, 200, 'Thank you. Your message has been sent.');

  const name = line(data.get('n'), 120);
  const email = line(data.get('e'), 200);
  const phone = line(data.get('ph'), 40);
  const type = line(data.get('t'), 60);
  const place = line(data.get('p'), 60);
  const page = line(data.get('page'), 200);
  const situation = line(data.get('sit'), 80);
  const details = String(data.get('m') || '').trim().slice(0, 8000);
  if (!name || !details) return reply(request, 400, 'Please add your name and project details.');
  if (!/^[\x21-\x7e]+@[\x21-\x7e]+\.[\x21-\x7e]+$/.test(email) || /[<>,;"]/.test(email)) return reply(request, 400, 'Please check your email address.');

  const files = data.getAll('files').filter(f => typeof f === 'object' && f.size > 0);
  if (files.length > MAX_FILES) return reply(request, 400, 'Please attach up to 5 files.');
  if (files.reduce((n, f) => n + f.size, 0) > MAX_BYTES) return reply(request, 413, 'Those files are too large. The limit is 4 MB in total.');
  const attachments = [];
  for (const f of files) {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if (!Object.hasOwn(TYPES, ext)) return reply(request, 400, 'Please attach PDF, DWG, JPG, PNG or HEIC files only.');
    const stem = line(f.name, 300).slice(0, -(ext.length + 1)).replace(/[^\w .()-]+/g, '_').slice(0, 80) || 'file';
    attachments.push({
      filename: `${stem}.${ext}`, content_type: TYPES[ext],
      content: Buffer.from(await f.arrayBuffer()).toString('base64')
    });
  }

  const failed = 'Your message did not send.';
  if (!env.RESEND_API_KEY) {
    console.error('Contact form: RESEND_API_KEY is not set');
    return reply(request, 503, failed);
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'User-Agent': 'maser-site-contact-form' },
      body: JSON.stringify({
        to: [env.CONTACT_TO || 'contact@maserconstruction.com'],
        from: env.CONTACT_FROM || 'Maser Construction website <onboarding@resend.dev>',
        reply_to: email,
        subject: `Project enquiry from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'not given'}\nProject type: ${type}\nLocation: ${place}${situation ? `\nSituation: ${situation}` : ''}\nFiles attached: ${attachments.length}\nSent from: ${page || 'not recorded'}\n\n${details}\n`,
        ...(attachments.length ? { attachments } : {})
      })
    });
    const out = await res.json().catch(() => ({}));
    if (res.ok && out.id) return reply(request, 200, 'Thank you. Your message has been sent.');
    console.error('Contact form: send failed', res.status, out.name || '', out.message || '');
  } catch (err) {
    console.error('Contact form: send failed', err && err.message);
  }
  return reply(request, 502, failed);
}
