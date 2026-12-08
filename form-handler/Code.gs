/**
 * Global Wellbeing Group website form handler (Google Apps Script).
 *
 * Receives the three website forms, checks Cloudflare Turnstile (spam protection),
 * and emails each submission. No secrets live in this file: they are stored in
 * Project Settings > Script Properties:
 *   TURNSTILE_SECRET   Cloudflare Turnstile secret key
 *   TO_EMAIL           Danielle's inbox: receives every form
 *   NICOLE_EMAIL       Nicole's inbox: also receives coaching (Career Clarity Session) requests
 *
 * Deploy > New deployment > Web app: Execute as "Me", Who has access "Anyone".
 */
function doPost(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Honeypot: real visitors never fill this hidden field.
    if (data.company) return json_({ ok: true });

    var name = String(data.name || '').trim().slice(0, 120);
    var email = String(data.email || '').trim().slice(0, 200);
    var notes = String(data.notes || '').trim().slice(0, 5000);
    var path = String(data.path || '').trim().slice(0, 120);
    var org = String(data.organization || '').trim().slice(0, 200);
    var formType = String(data.form || 'contact').slice(0, 40);

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json_({ ok: false, error: 'Please add your name and a valid email address.' });
    }

    var verify = JSON.parse(UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'post',
      payload: { secret: props.getProperty('TURNSTILE_SECRET'), response: String(data.token || '') },
      muteHttpExceptions: true
    }).getContentText());
    if (!verify.success) return json_({ ok: false, error: 'Spam check failed.' });

    var LABELS = {
      organizations: 'Organization inquiry',
      coaching: 'Career Clarity Session request',
      universities: 'University partnership inquiry',
      call: 'Call request'
    };
    var label = LABELS[formType] || 'Website inquiry';
    // Everything goes to Danielle; coaching requests also go to Nicole.
    var recipients = [props.getProperty('TO_EMAIL')];
    if (formType === 'coaching' && props.getProperty('NICOLE_EMAIL')) recipients.push(props.getProperty('NICOLE_EMAIL'));
    var to = recipients.filter(String).join(',');

    var lines = [label + ' from globalwellbeinggroup.com', '', 'Name: ' + name, 'Email: ' + email];
    if (org) lines.push((formType === 'call' ? 'Organization: ' : 'University: ') + org);
    if (path) lines.push('Where they are today: ' + path);
    lines.push('', 'Message:', notes || '(none)');

    MailApp.sendEmail({ to: to, replyTo: email, subject: label + ': ' + name, body: lines.join('\n'), name: 'GWG Website' });
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'We could not send your message.' });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
