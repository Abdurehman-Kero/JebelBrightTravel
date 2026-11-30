// The agency's real details (sources: business cards, letterhead; decisions Q31–Q38 in docs/plan/07-questions.md).
// The pages read the contact details through `lib/contact.ts`: what people saved in the Staff Portal (Website, Contact) wins,
// and these built-in values fill whatever is still empty (or everything while the API cannot be reached).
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
  licenseNumber: null as string | null,
} as const;
