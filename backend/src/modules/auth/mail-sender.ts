/**
 * Who the emails say they are from. Gmail (and Google Workspace) only sends as the account it signs in as: when `MAIL_FROM` names another
 * address (the default is `no-reply@jebelbrighttravel.com`), Gmail swaps it for the account's own address, and a message whose
 * sender does not match the account is the classic reason mail reaches the account itself but is spam-filtered or refused for everyone else.
 * So with a Google SMTP server the From is the signed-in address, keeps the display name of `MAIL_FROM`, and replies go to `MAIL_FROM`.
 * Any other mail server (the agency's own domain, SendGrid, ...) is left exactly as configured.
 */
export interface MailSender {
  from: string;
  replyTo?: string;
}

const GOOGLE_HOSTS = new Set(['smtp.gmail.com', 'smtp-relay.gmail.com', 'smtp.googlemail.com']);

/** `Name <address>` or `address` -> its parts. */
function parseAddress(value: string): { name: string; address: string } {
  const match = /^\s*(?:"?([^"<]*?)"?\s*)?<([^>]+)>\s*$/.exec(value);
  return match ? { name: (match[1] ?? '').trim(), address: match[2]!.trim() } : { name: '', address: value.trim() };
}

export function mailSender(smtpUrl: string | undefined, mailFrom: string): MailSender {
  if (!smtpUrl) return { from: mailFrom };
  let url: URL;
  try {
    url = new URL(smtpUrl);
  } catch {
    return { from: mailFrom };
  }
  if (!GOOGLE_HOSTS.has(url.hostname.toLowerCase())) return { from: mailFrom };
  const login = decodeURIComponent(url.username).trim();
  if (!login.includes('@')) return { from: mailFrom };

  const wanted = parseAddress(mailFrom);
  if (wanted.address.toLowerCase() === login.toLowerCase()) return { from: mailFrom };
  return { from: wanted.name ? `${wanted.name} <${login}>` : login, replyTo: wanted.address };
}
