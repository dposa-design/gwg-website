// Cloudflare Worker: receives the GWG contact form and emails it to you.
// Route: globalwellbeinggroup.com/api/contact (see wrangler.toml)

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return json({ ok: false, error: 'Method not allowed.' }, 405);

    let data;
    try {
      data = await request.json();
    } catch {
      return json({ ok: false, error: 'Invalid request.' }, 400);
    }

    const name = String(data.name || '').trim().slice(0, 120);
    const email = String(data.email || '').trim().slice(0, 200);
    const notes = String(data.notes || '').trim().slice(0, 5000);
    const formType = String(data.form || 'contact').slice(0, 40);
    const path = String(data.path || '').trim().slice(0, 80);
    const org = String(data.organization || '').trim().slice(0, 200);
    const LABELS = { organizations: 'Organization inquiry', coaching: 'Free coaching session request', universities: 'University course inquiry' };
    const label = LABELS[formType] || 'Website inquiry';

    // Honeypot: real visitors never fill this hidden field.
    if (data.company) return json({ ok: true });

    if (!name || !EMAIL_RE.test(email)) {
      return json({ ok: false, error: 'Please add your name and a valid email address.' }, 400);
    }

    // Verify Cloudflare Turnstile
    const form = new FormData();
    form.append('secret', env.TURNSTILE_SECRET);
    form.append('response', String(data.token || ''));
    const ip = request.headers.get('CF-Connecting-IP');
    if (ip) form.append('remoteip', ip);
    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form,
    }).then((r) => r.json()).catch(() => ({ success: false }));

    if (!verify.success) {
      return json({ ok: false, error: 'Spam check failed.' }, 400);
    }

    const text = [
      `${label} from globalwellbeinggroup.com`,
      '',
      `Name: ${name}`,
      `Email: ${email}`,
      ...(org ? [`University: ${org}`] : []),
      ...(path ? [`Path: ${path}`] : []),
      '',
      'Message:',
      notes || '(none)',
    ].join('\n');

    try {
      await env.EMAIL.send({
        to: env.TO_EMAIL,
        from: env.FROM_EMAIL,
        replyTo: email,
        subject: `${label}: ${name}`,
        text,
      });
    } catch (err) {
      console.error('Email send failed', err && err.code, err && err.message);
      return json({ ok: false, error: 'We could not send your message.' }, 502);
    }

    return json({ ok: true });
  },
};
