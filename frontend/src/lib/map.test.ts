import { describe, expect, it } from "vitest";
import { mapTarget } from "./map";

const address = ["Jemo 1, Kelela Building", "4th floor, office no. 4", "Addis Ababa, Ethiopia"];

describe("mapTarget", () => {
  it("uses the spot inside a Google Maps link, and sends a tap to directions", () => {
    const withPin = mapTarget("https://www.google.com/maps/place/Kelela+Building/@8.958,38.716,17z/data=abc", address);
    expect(withPin.query).toBe("8.958,38.716");
    expect(withPin.embedSrc).toBe("https://www.google.com/maps?q=8.958%2C38.716&z=17&t=k&output=embed");
    expect(withPin.href).toBe("https://www.google.com/maps/dir/?api=1&destination=8.958%2C38.716");
  });

  it("opens the very place when the link carries its number, for the map and for a tap", () => {
    const place = mapTarget("https://www.google.com/maps?cid=14762590680684977695", address);
    expect(place.embedSrc).toBe("https://www.google.com/maps?cid=14762590680684977695&z=17&t=k&output=embed");
    expect(place.href).toBe("https://www.google.com/maps?cid=14762590680684977695");
    expect(mapTarget("https://www.google.com/maps?cid=abc", address).query).toBe("Jemo 1, Kelela Building, Addis Ababa, Ethiopia"); // not a number: ignored
  });

  it("reads the query of a search link, as coordinates or as words", () => {
    expect(mapTarget("https://www.google.com/maps/search/?api=1&query=8.9578,38.7161", address).query).toBe("8.9578,38.7161");
    expect(mapTarget("https://www.google.com/maps/search/?api=1&query=Kelela+Building+Jemo+1+Addis+Ababa", address).query).toBe("Kelela Building Jemo 1 Addis Ababa");
    expect(mapTarget("https://www.google.com/maps?q=8.95%2C38.71", address).query).toBe("8.95,38.71");
  });

  it("reads the name of a place link that has no coordinates", () => {
    expect(mapTarget("https://www.google.com/maps/place/Kelela+Building,+Addis+Ababa", address).query).toBe("Kelela Building, Addis Ababa");
  });

  it("falls back to the building and the city when the link hides its spot, and keeps the saved link for the tap", () => {
    const short = mapTarget("https://maps.app.goo.gl/abc123", address);
    expect(short.query).toBe("Jemo 1, Kelela Building, Addis Ababa, Ethiopia");
    expect(short.href).toBe("https://maps.app.goo.gl/abc123");
  });

  it("works with no link at all, and ignores anything that is not a web address", () => {
    expect(mapTarget(null, address).query).toBe("Jemo 1, Kelela Building, Addis Ababa, Ethiopia");
    expect(mapTarget("javascript:alert(1)", address).embedSrc).toContain("Kelela");
    expect(mapTarget(null, []).query).toBe("Addis Ababa, Ethiopia");
  });
});
