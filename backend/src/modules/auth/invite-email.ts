import { accessSummary, accessText, type StaffArea, type StaffLanguage, type StaffRole } from '@jebel/shared';

// The email a new staff member gets: a link to choose their own password, and a description of what their account can do.
// Written in the language the admin chose for them (English, Afaan Oromoo, Amharic, Arabic). The role and area texts come from
// @jebel/shared, the same ones the admin saw when choosing the access, so the email says what the screen said.
// The non-English words are AI drafts until a native speaker reviews them; Afaan Oromoo uses the formal plural.

interface Words {
  subject: string;
  hello: (name: string) => string;
  added: (role: string) => string;
  access: string;
  action: string;
  linkNote: (days: number) => string;
  ignore: string;
  copyLink: string;
}

const words: Record<StaffLanguage, Words> = {
  en: {
    subject: 'Your Jebel Bright Travel staff account',
    hello: (name) => `Hello ${name},`,
    added: (role) => `You have been added to the Jebel Bright Travel Staff Portal as ${role}.`,
    access: 'What you can open',
    action: 'Choose your password',
    linkNote: (days) => `This link works once and for ${days} days. After you choose your password you are signed in.`,
    ignore: 'If you were not expecting this message, you can ignore it. Nobody can use your account until you choose a password.',
    copyLink: 'If the button does not work, copy this address into your browser:',
  },
  om: {
    subject: 'Herrega hojjettoota Jebel Bright Travel keessan',
    hello: (name) => `Akkam jirtu ${name},`,
    added: (role) => `Poortaalii Hojjettoota Jebel Bright Travel keessatti ${role} ta'uudhaan dabalamtaniirtu.`,
    access: 'Wanta banuu dandeessan',
    action: 'Jecha icciitii keessan filadhaa',
    linkNote: (days) => `Linkiin kun al tokko qofa kan hojjetu yoo ta'u guyyaa ${days} tti ni hojjeta. Jecha icciitii erga filattanii booda ni seentu.`,
    ignore: "Ergaan kun isin hin eegamne yoo ta'e, tuffachuu dandeessu. Hanga jecha icciitii filattanitti namni tokko herrega keessan fayyadamuu hin danda'u.",
    copyLink: "Yoo qabduun hin hojjanne, teessoo kana biraawzarii keessan irratti maxxansaa:",
  },
  am: {
    subject: 'የጀበል ብራይት ትራቬል የሠራተኛ መለያዎ',
    hello: (name) => `ሰላም ${name}፣`,
    added: (role) => `በጀበል ብራይት ትራቬል የሠራተኞች መተግበሪያ ውስጥ እንደ ${role} ተጨምረዋል።`,
    access: 'መክፈት የሚችሉት',
    action: 'የይለፍ ቃልዎን ይምረጡ',
    linkNote: (days) => `ይህ አገናኝ አንድ ጊዜ ብቻ የሚሠራ ሲሆን ለ${days} ቀናት ያገለግላል። የይለፍ ቃልዎን ከመረጡ በኋላ ወዲያው ይገባሉ።`,
    ignore: 'ይህን መልዕክት ካልጠበቁ ችላ ሊሉት ይችላሉ። የይለፍ ቃል እስኪመርጡ ድረስ ማንም መለያዎን መጠቀም አይችልም።',
    copyLink: 'አዝራሩ ካልሠራ ይህን አድራሻ ወደ አሳሽዎ ይቅዱ፦',
  },
  ar: {
    subject: 'حسابك في بوابة موظفي جبل برايت للسفر',
    hello: (name) => `مرحبًا ${name}،`,
    added: (role) => `تمت إضافتك إلى بوابة موظفي Jebel Bright Travel بصفة ${role}.`,
    access: 'ما يمكنك فتحه',
    action: 'اختر كلمة المرور',
    linkNote: (days) => `يعمل هذا الرابط مرة واحدة ولمدة ${days} أيام. بعد اختيار كلمة المرور يتم تسجيل دخولك.`,
    ignore: 'إذا لم تكن تتوقع هذه الرسالة فيمكنك تجاهلها. لا يمكن لأحد استخدام حسابك حتى تختار كلمة المرور.',
    copyLink: 'إذا لم يعمل الزر فانسخ هذا العنوان إلى المتصفح:',
  },
};

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export interface InviteEmailInput {
  language: StaffLanguage;
  name: string;
  role: StaffRole;
  areas: readonly StaffArea[];
  /** The one-time link, ending with the token. It is the only secret in the message. */
  link: string;
  days: number;
}

/** The subject, a plain-text body and an HTML body (a person's name is escaped, so a name cannot inject markup). */
export function buildInviteEmail(input: InviteEmailInput): { subject: string; text: string; html: string } {
  const w = words[input.language];
  const roleText = accessText[input.language].roles[input.role];
  const open = accessSummary(input.language, { role: input.role, areas: input.areas });
  const rtl = input.language === 'ar';

  const text = [
    w.hello(input.name),
    '',
    w.added(roleText.name),
    roleText.description,
    '',
    `${w.access}:`,
    ...open.map((entry) => `- ${entry.name}: ${entry.hint}`),
    '',
    `${w.action}: ${input.link}`,
    '',
    w.linkNote(input.days),
    w.ignore,
    '',
    'Jebel Bright Travel',
  ].join('\n');

  const list = open.map((entry) => `<li style="margin:0 0 6px"><strong>${escapeHtml(entry.name)}</strong>: ${escapeHtml(entry.hint)}</li>`).join('');
  const html = `<div dir="${rtl ? 'rtl' : 'ltr'}" style="font-family:Arial,Helvetica,sans-serif;color:#1f2f63;max-width:560px;line-height:1.5">
<p>${escapeHtml(w.hello(input.name))}</p>
<p>${escapeHtml(w.added(roleText.name))}</p>
<p>${escapeHtml(roleText.description)}</p>
<p style="margin-bottom:4px"><strong>${escapeHtml(w.access)}</strong></p>
<ul style="padding-inline-start:20px;margin-top:4px">${list}</ul>
<p style="margin:24px 0"><a href="${escapeHtml(input.link)}" style="background:#1f2f63;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;display:inline-block;font-weight:bold">${escapeHtml(w.action)}</a></p>
<p style="font-size:13px;color:#555">${escapeHtml(w.copyLink)}<br><span dir="ltr" style="word-break:break-all">${escapeHtml(input.link)}</span></p>
<p style="font-size:13px;color:#555">${escapeHtml(w.linkNote(input.days))}</p>
<p style="font-size:13px;color:#555">${escapeHtml(w.ignore)}</p>
<p style="font-size:13px;color:#555">Jebel Bright Travel</p>
</div>`;

  return { subject: w.subject, text, html };
}
