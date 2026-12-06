import { describe, expect, it } from "vitest";
import type { Contact } from "./contact";
import { breadcrumbJsonLd, businessJsonLd, jsonLdText, pageMetadata, shareCard } from "./seo";

const contact: Contact = {
  phones: [
    { display: "+251 91 228 9996", tel: "+251912289996", whatsapp: true, telegram: true },
    { display: "+251 98 877 0707", tel: "+251988770707", whatsapp: false, telegram: false },
  ],
  mainPhone: { display: "+251 91 228 9996", tel: "+251912289996", whatsapp: true, telegram: true },
  emails: [{ label: "General", address: "hello@example.test" }],
  address: ["Jemo 1, Kelela Building", "4th floor, office no. 4", "Addis Ababa, Ethiopia"],
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Kelela+Building",
  telegramUrl: "https://t.me/Abbaa_jabal",
  whatsappNumber: null,
  hours: null,
  licenseNumber: null,
  socials: { facebook: "https://facebook.com/jebel", tiktok: "https://tiktok.com/@jebel" },
};

describe("pageMetadata", () => {
  const meta = pageMetadata({ locale: "am", path: "/umrah", title: "Umrah | Brand", description: "About Umrah." });

  it("keeps the title as written and points search engines at the page in every language", () => {
    expect(meta.title).toEqual({ absolute: "Umrah | Brand" });
    expect(meta.alternates?.canonical).toBe("/am/umrah");
    expect(Object.keys(meta.alternates?.languages ?? {}).sort()).toEqual(["am", "ar", "en", "om", "so", "ti", "x-default"]);
    expect(meta.alternates?.languages?.["x-default"]).toBe("/en/umrah");
  });

  it("gives the shared link its own title, description and language", () => {
    expect(meta.openGraph).toMatchObject({ type: "website", title: "Umrah | Brand", description: "About Umrah.", url: "/am/umrah", locale: "am_ET" });
  });

  it("always names the share card, so a page with its own preview text keeps the picture", () => {
    expect(meta.openGraph?.images).toEqual([shareCard]);
    expect(meta.twitter).toMatchObject({ card: "summary_large_image", images: [shareCard] });
  });
});

describe("businessJsonLd", () => {
  const data = businessJsonLd(contact, "en", "A travel agency.");
  const agency = data["@graph"][0] as Record<string, unknown>;

  it("describes the agency from its contact details", () => {
    expect(agency["@type"]).toBe("TravelAgency");
    expect(agency.telephone).toBe("+251912289996");
    expect(agency.email).toBe("hello@example.test");
    expect(agency.address).toMatchObject({ streetAddress: "Jemo 1, Kelela Building, 4th floor, office no. 4", addressLocality: "Addis Ababa", addressCountry: "ET" });
    expect(agency.sameAs).toEqual(["https://facebook.com/jebel", "https://tiktok.com/@jebel"]);
    expect((agency.contactPoint as unknown[]).length).toBe(2);
  });

  it("never carries a price (decision D1)", () => {
    expect(JSON.stringify(data)).not.toMatch(/price|offers|cost|ETB|USD/i);
  });

  it("leaves out what is not known yet", () => {
    const bare = businessJsonLd({ ...contact, socials: {}, licenseNumber: null }, "en", "x")["@graph"][0] as Record<string, unknown>;
    expect(bare).not.toHaveProperty("sameAs");
    expect(bare).not.toHaveProperty("identifier");
  });
});

describe("jsonLdText and breadcrumbJsonLd", () => {
  it("cannot be used to close the script tag", () => {
    expect(jsonLdText({ a: "</script><script>alert(1)</script>" })).not.toContain("</script>");
  });

  it("lists home, then the page", () => {
    const trail = breadcrumbJsonLd("en", "Home", "Umrah").itemListElement;
    expect(trail.map((item) => item.name)).toEqual(["Home", "Umrah"]);
    expect(trail[0].position).toBe(1);
  });
});
