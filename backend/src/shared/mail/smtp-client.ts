import { createConnection } from 'node:net';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface MailSender {
  send(message: MailMessage): Promise<{ delivered: boolean; error?: string }>;
}

export class SmtpMailSender implements MailSender {
  constructor(private readonly smtpUrl?: string, private readonly fromAddress = 'no-reply@studymate.local') {}

  async send(message: MailMessage): Promise<{ delivered: boolean; error?: string }> {
    if (!this.smtpUrl) return { delivered: false };
    let host: string;
    let port: number;
    try {
      const parsed = new URL(this.smtpUrl);
      host = parsed.hostname;
      port = parsed.port ? Number(parsed.port) : 25;
    } catch {
      return { delivered: false, error: 'INVALID_SMTP_URL' };
    }

    return new Promise((resolve) => {
      const socket = createConnection({ host, port });
      let buffer = '';
      let step = 0;
      const safeTo = message.to.replace(/[\r\n]/g, '');
      const safeSubject = message.subject.replace(/[\r\n]/g, ' ');
      const body = message.text.replace(/\r?\n/g, '\r\n').replace(/^\./gm, '..');
      const commands = [
        'EHLO studymate.local',
        `MAIL FROM:<${this.fromAddress}>`,
        `RCPT TO:<${safeTo}>`,
        'DATA',
        `From: StudyMate <${this.fromAddress}>\r\nTo: <${safeTo}>\r\nSubject: =?UTF-8?B?${Buffer.from(safeSubject, 'utf8').toString('base64')}?=\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${Buffer.from(body, 'utf8').toString('base64')}\r\n.`,
        'QUIT',
      ];
      let settled = false;
      const finish = (delivered: boolean, error?: string) => {
        if (settled) return;
        settled = true;
        socket.destroy();
        resolve(error ? { delivered, error } : { delivered });
      };
      socket.setTimeout(4000, () => finish(false, 'SMTP_TIMEOUT'));
      socket.on('error', (err) => finish(false, err.message));
      socket.on('data', (chunk) => {
        buffer += chunk.toString('utf8');
        if (!buffer.endsWith('\r\n')) return;
        const lines = buffer.trim().split('\r\n');
        const last = lines[lines.length - 1] ?? '';
        if (last.length >= 4 && last[3] === '-') return; // multiline SMTP response
        buffer = '';
        const code = Number(last.slice(0, 3));
        if (code >= 400) return finish(false, last);
        if (step < commands.length) {
          socket.write(`${commands[step]}\r\n`);
          step += 1;
        } else {
          finish(true);
        }
      });
    });
  }
}
