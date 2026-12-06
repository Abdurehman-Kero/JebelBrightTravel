import type { StaffArea, StaffRole } from './vocabulary.js';
import type { StaffLanguage } from './vocabulary.js';

// What each role and each area of the Staff Portal means, in the four Staff Portal languages. One definition for the
// invitation email (written by the API) and the screens that choose and show a person's access (the Staff Portal), so the
// description a person receives is the same one the Super Admin saw when choosing it. The non-English texts are AI drafts until a
// native speaker reviews them (the same rule as the rest of the interface); Afaan Oromoo uses the formal plural.

/** `work` is what every staff member can always open (Today, Inbox, Bookings); `settings` is for admins only. */
export type AccessTextKey = 'work' | StaffArea | 'settings';

export interface AccessText {
  roles: Record<StaffRole, { name: string; description: string }>;
  areas: Record<AccessTextKey, { name: string; hint: string }>;
}

export const accessText: Record<StaffLanguage, AccessText> = {
  en: {
    roles: {
      admin: {
        name: 'Super Admin',
        description:
          'Full access. You can do everything staff can do, confirm payments, edit the website, see reports, add people, choose what each person can open, and add other admins.',
      },
      staff: {
        name: 'Staff',
        description:
          'You do the daily work: requests, bookings, documents and payment records. The Super Admin decides which other areas you can open; the ones you can open are listed below.',
      },
    },
    areas: {
      work: { name: 'Today, Inbox and Bookings', hint: 'See new requests, send prices, follow every booking, check documents and record payments.' },
      customers: { name: 'Customers', hint: 'People and their travelers, passports and booking history.' },
      umrah_hajj: { name: 'Umrah & Hajj', hint: 'Packages, departures, groups, rooming and manifests.' },
      payments: { name: 'Payments', hint: 'Confirm payment receipts and handle refunds.' },
      website: { name: 'Website', hint: 'Edit what the public website shows, and publish it.' },
      reports: { name: 'Reports', hint: 'Requests, bookings and results by service and month.' },
      settings: { name: 'Settings and staff', hint: 'Add people, choose what each can open, and manage price lists and company details.' },
    },
  },
  om: {
    roles: {
      admin: {
        name: 'Bulchaa Olaanaa (Super Admin)',
        description:
          "Hayyama guutuu qabdu. Wanta hojjettoonni hojjetan hunda hojjechuu, kaffaltii mirkaneessuu, marsariitii gulaaluu, gabaasa ilaaluu, namoota dabaluu, wanta tokkoon tokkoon isaanii banuu danda'an murteessuu fi bulchitoota biroo dabaluu dandeessu.",
      },
      staff: {
        name: 'Hojjataa',
        description:
          "Hojii guyyaa guyyaa hojjettu: gaaffii, qabsiisa, sanadoota fi galmee kaffaltii. Kutaalee biroo banuu dandeessan Hogganaan Olaanaan murteessa; kanneen banuu dandeessan armaan gadii tarreeffamaniiru.",
      },
    },
    areas: {
      work: { name: "Har'a, Galtee fi Qabsiisa", hint: 'Gaaffii haaraa ilaaluu, gatii ergu, qabsiisa hunda hordofuu, sanadoota mirkaneessuu fi kaffaltii galmeessuu.' },
      customers: { name: 'Maamiltoota', hint: 'Namoota, imaltoota isaanii, paaspoortii fi seenaa qabsiisaa.' },
      umrah_hajj: { name: 'Umraa fi Hajjii', hint: "Paakeejii, imala bahuu, garee, kutaa bultii fi tarree imaltootaa." },
      payments: { name: 'Kaffaltiiwwan', hint: "Rasiidii kaffaltii mirkaneessuu fi deebii maallaqaa hojjechuu." },
      website: { name: 'Marsariitii', hint: 'Wanta marsariitiin ummataaf agarsiisu gulaaluu fi maxxansuu.' },
      reports: { name: 'Gabaasawwan', hint: "Gaaffii, qabsiisa fi bu'aa tajaajilaan fi ji'aan." },
      settings: { name: "Qindaa'ina fi hojjettoota", hint: "Namoota dabaluu, wanta tokkoon tokkoon isaanii banuu danda'an filachuu, tarree gatii fi odeeffannoo dhaabbataa bulchuu." },
    },
  },
  am: {
    roles: {
      admin: {
        name: 'ዋና አስተዳዳሪ (Super Admin)',
        description:
          'ሙሉ መብት አለዎት። ሠራተኞች የሚሠሩትን ሁሉ መሥራት፣ ክፍያዎችን ማረጋገጥ፣ ድረ ገጹን ማስተካከል፣ ሪፖርቶችን ማየት፣ ሰዎችን ማከል፣ እያንዳንዳቸው ምን መክፈት እንደሚችሉ መወሰንና ሌሎች አስተዳዳሪዎችን ማከል ይችላሉ።',
      },
      staff: {
        name: 'ሠራተኛ',
        description:
          'የዕለት ተዕለት ሥራ ይሠራሉ፦ ጥያቄዎች፣ ምዝገባዎች፣ ሰነዶችና የክፍያ መዝገቦች። ሌሎች ክፍሎችን መክፈት ይችሉ እንደሆነ ዋና አስተዳዳሪው ይወስናል፤ መክፈት የሚችሉት ከታች ተዘርዝረዋል።',
      },
    },
    areas: {
      work: { name: 'ዛሬ፣ የገቢ ሳጥንና ምዝገባዎች', hint: 'አዳዲስ ጥያቄዎችን ማየት፣ ዋጋ መላክ፣ ሁሉንም ምዝገባዎች መከታተል፣ ሰነዶችን መፈተሽና ክፍያዎችን መመዝገብ።' },
      customers: { name: 'ደንበኞች', hint: 'ሰዎችና ተጓዦቻቸው፣ ፓስፖርቶች እና የምዝገባ ታሪክ።' },
      umrah_hajj: { name: 'ዑምራና ሐጅ', hint: 'ፓኬጆች፣ መነሻዎች፣ ቡድኖች፣ የክፍል ምደባና የተጓዦች ዝርዝር።' },
      payments: { name: 'ክፍያዎች', hint: 'የክፍያ ደረሰኞችን ማረጋገጥና ተመላሾችን መያዝ።' },
      website: { name: 'ድረ ገጽ', hint: 'ድረ ገጹ ለሕዝብ የሚያሳየውን ማስተካከልና ማሳተም።' },
      reports: { name: 'ሪፖርቶች', hint: 'ጥያቄዎች፣ ምዝገባዎችና ውጤቶች በአገልግሎትና በወር።' },
      settings: { name: 'ቅንብሮችና ሠራተኞች', hint: 'ሰዎችን ማከል፣ እያንዳንዳቸው ምን መክፈት እንደሚችሉ መምረጥ፣ የዋጋ ዝርዝሮችንና የድርጅት መረጃን ማስተዳደር።' },
    },
  },
  ar: {
    roles: {
      admin: {
        name: 'المشرف العام (Super Admin)',
        description:
          'لديك صلاحيات كاملة: يمكنك فعل كل ما يفعله الموظفون، وتأكيد المدفوعات، وتعديل الموقع، وعرض التقارير، وإضافة الأشخاص، وتحديد ما يمكن لكل شخص فتحه، وإضافة مديرين آخرين.',
      },
      staff: {
        name: 'موظف',
        description:
          'تقوم بالعمل اليومي: الطلبات والحجوزات والوثائق وتسجيل المدفوعات. يحدد المشرف العام الأقسام الأخرى التي يمكنك فتحها، وما يمكنك فتحه مذكور أدناه.',
      },
    },
    areas: {
      work: { name: 'اليوم والوارد والحجوزات', hint: 'عرض الطلبات الجديدة وإرسال الأسعار ومتابعة كل حجز وفحص الوثائق وتسجيل المدفوعات.' },
      customers: { name: 'العملاء', hint: 'الأشخاص ومسافروهم وجوازات السفر وسجل الحجوزات.' },
      umrah_hajj: { name: 'العمرة والحج', hint: 'الباقات والرحلات والمجموعات وتوزيع الغرف وقوائم المسافرين.' },
      payments: { name: 'المدفوعات', hint: 'تأكيد إيصالات الدفع ومعالجة المبالغ المستردة.' },
      website: { name: 'الموقع', hint: 'تعديل ما يعرضه الموقع للجمهور ونشره.' },
      reports: { name: 'التقارير', hint: 'الطلبات والحجوزات والنتائج حسب الخدمة والشهر.' },
      settings: { name: 'الإعدادات والموظفون', hint: 'إضافة الأشخاص وتحديد ما يمكن لكل منهم فتحه وإدارة قوائم الأسعار وبيانات الشركة.' },
    },
  },
};

/** What a person with this access can open, in the order of the screen: the daily work first, then each area they have, then the admin-only ones for admins. */
export function accessSummary(language: StaffLanguage, person: { role: StaffRole; areas: readonly StaffArea[] }): { name: string; hint: string }[] {
  const text = accessText[language].areas;
  const keys: AccessTextKey[] = ['work', 'customers', 'umrah_hajj', 'payments', 'website', 'reports'];
  const open = keys.filter((key) => key === 'work' || person.role === 'admin' || person.areas.includes(key as StaffArea));
  if (person.role === 'admin') open.push('settings');
  return open.map((key) => text[key]);
}
