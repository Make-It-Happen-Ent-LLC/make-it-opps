import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { sendInquiryNotification, emailDeliveryConfigured } from '../lib/email.ts';

/** Minimal SMTP sink: accepts EHLO/MAIL/RCPT/DATA/QUIT and records each message. */
function startSmtpSink() {
  const messages = [];
  const server = net.createServer(socket => {
    socket.setEncoding('utf8');
    let buffer = '';
    let inData = false;
    let current = { to: [], data: '' };
    socket.write('220 qa.local ESMTP\r\n');
    socket.on('data', chunk => {
      buffer += chunk;
      let index;
      while ((index = buffer.indexOf('\r\n')) >= 0) {
        const line = buffer.slice(0, index);
        buffer = buffer.slice(index + 2);
        if (inData) {
          if (line === '.') {
            inData = false;
            messages.push(current);
            current = { to: [], data: '' };
            socket.write('250 2.0.0 queued\r\n');
          } else {
            current.data += line + '\n';
          }
          continue;
        }
        const verb = line.split(' ')[0].toUpperCase();
        if (verb === 'EHLO' || verb === 'HELO') socket.write('250 qa.local\r\n');
        else if (verb === 'MAIL') socket.write('250 2.1.0 ok\r\n');
        else if (verb === 'RCPT') { current.to.push(line.replace(/^RCPT TO:</i, '').replace(/>.*$/, '')); socket.write('250 2.1.5 ok\r\n'); }
        else if (verb === 'DATA') { inData = true; socket.write('354 end with .\r\n'); }
        else if (verb === 'QUIT') { socket.write('221 bye\r\n'); socket.end(); }
        else socket.write('250 ok\r\n');
      }
    });
    socket.on('error', () => {});
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve({ server, messages, port: server.address().port })));
}

test('inquiry email falls back to an authenticated SMTP relay when Resend is absent', async () => {
  const saved = { ...process.env };
  for (const key of ['RESEND_API_KEY', 'RESEND_FROM_EMAIL', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'SMTP_FROM', 'SMTP_SECURE', 'INQUIRY_NOTIFICATION_EMAIL']) delete process.env[key];
  const { server, messages, port } = await startSmtpSink();
  try {
    process.env.SMTP_HOST = '127.0.0.1';
    process.env.SMTP_PORT = String(port);
    process.env.SMTP_FROM = 'DJ YS <bookings@example.test>';
    process.env.INQUIRY_NOTIFICATION_EMAIL = 'opps@makeithappenentllc.com';
    assert.equal(emailDeliveryConfigured(), true);
    const result = await sendInquiryNotification({
      leadId: 4242, name: 'QA Tester', email: 'tester@example.test', eventType: 'Wedding', eventDate: '2027-06-12',
      venue: 'The Loft', message: 'QA SMTP relay check', city: 'Minneapolis', guestCount: 150, budgetRange: '$5,000 – $10,000', sourcePage: '/booking',
    });
    assert.equal(result.status, 'sent');
    assert.equal(messages.length, 2, 'owner notification + visitor receipt');
    assert.deepEqual(messages[0].to, ['opps@makeithappenentllc.com']);
    assert.deepEqual(messages[1].to, ['tester@example.test']);
    assert.match(messages[0].data, /Subject: =\?UTF-8\?Q\?New_Wedding_inquiry/);
    assert.match(messages[0].data, /Reply-To: tester@example\.test/);
    assert.match(messages[0].data, /QA SMTP relay check/);
    assert.match(messages[1].data, /Reference: inquiry #4242/);
    assert.match(messages[1].data, /confirmed only after the team reviews/);
  } finally {
    server.close();
    for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key];
    Object.assign(process.env, saved);
  }
});

test('missing Resend and SMTP credentials keep email delivery honestly disabled', async () => {
  const saved = { ...process.env };
  for (const key of ['RESEND_API_KEY', 'RESEND_FROM_EMAIL', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'SMTP_FROM', 'INQUIRY_NOTIFICATION_EMAIL']) delete process.env[key];
  try {
    assert.equal(emailDeliveryConfigured(), false);
    process.env.INQUIRY_NOTIFICATION_EMAIL = 'opps@makeithappenentllc.com';
    const result = await sendInquiryNotification({ leadId: 1, name: 'No One', email: 'nobody@example.test', eventType: 'Other', eventDate: null, venue: null, message: null });
    assert.deepEqual(result, { status: 'disabled' });
  } finally {
    for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key];
    Object.assign(process.env, saved);
  }
});
