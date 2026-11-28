// The agency's real details (sources: business cards, letterhead; decisions Q31–Q38 in docs/plan/07-questions.md).
// Values marked null are still waiting for the owner and stay hidden until filled in.

const mainPhone = "+251912289996";

export const agency = {
  name: "Jebel Bright Travel Agency",
  /** Public origin; must be the real https domain in production (canonical URLs, sitemap, previews). */
  url: process.env.SITE_URL ?? "http://localhost:3000",
  phones: [
    { display: "+251 91 228 9996", tel: mainPhone },
    { display: "+251 98 877 0707", tel: "+251988770707" },
  ],
  mainPhone: { display: "+251 91 228 9996", tel: mainPhone },
  /** Switches to info@jebelbrighttravel.com once that mailbox exists (Q33). */
  email: "jebelbrighttravel@gmail.com",
  address: ["Jemo 1, Kelela Building", "4th floor, office no. 4", "Addis Ababa, Ethiopia"],
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Kelela+Building+Jemo+1+Addis+Ababa",
  telegramUrl: `https://t.me/${mainPhone}`,
  whatsappUrl: (text: string) => `https://wa.me/${mainPhone.slice(1)}?text=${encodeURIComponent(text)}`,
  licenseNumber: null as string | null,
  social: {} as Partial<Record<"facebook" | "instagram" | "youtube" | "tiktok" | "telegram" | "x", string>>,
} as const;
