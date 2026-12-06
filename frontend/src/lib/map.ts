// Where the office map points. The agency saves a "Map link" in the Staff Portal (Website > Contact); the embedded map follows it:
//   - a Google Maps link of a place (`https://www.google.com/maps?cid=...`, the number of the place) opens that very place on the map and on a tap;
//   - a Google Maps link that carries the spot (`.../@8.95,38.71,17z`, `?q=8.95,38.71`, `?query=Kelela+Building`, `destination=...`) is used as it is;
//   - a short share link (maps.app.goo.gl) hides the spot, so the map searches the office address instead, and the click still opens that link;
//   - with no link at all, the address lines are used.
// Staff get an exact pin by dropping it at the office in Google Maps and pasting the link of the place.

export type MapTarget = {
  /** What the map is asked to show: "lat,lng" or a text to search. */
  query: string;
  /** The embeddable map, in satellite ("Earth") view (no API key; Google shows its own marker). */
  embedSrc: string;
  /** Where a tap goes: directions to the office, or the saved link when it hides its spot. */
  href: string;
};

const onlyCoordinates = /^(-?\d{1,3}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)$/;

function fromLink(mapUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(mapUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const at = url.pathname.match(/@(-?\d{1,3}\.\d+),(-?\d{1,3}\.\d+)/);
  if (at) return `${at[1]},${at[2]}`;
  for (const key of ["query", "q", "destination", "ll"]) {
    const value = url.searchParams.get(key)?.trim();
    if (value) {
      const pair = value.match(onlyCoordinates);
      return pair ? `${pair[1]},${pair[2]}` : value;
    }
  }
  const place = url.pathname.match(/\/place\/([^/@]+)/);
  if (place) return decodeURIComponent(place[1].replace(/\+/g, " "));
  return null;
}

/** The number of a place in a Google Maps link (`?cid=14762590680684977695`), or null. */
function placeNumber(mapUrl: string): string | null {
  try {
    const cid = new URL(mapUrl).searchParams.get("cid");
    return cid && /^\d{5,25}$/.test(cid) ? cid : null;
  } catch {
    return null;
  }
}

export function mapTarget(mapUrl: string | null, address: readonly string[]): MapTarget {
  const cid = mapUrl ? placeNumber(mapUrl) : null;
  if (cid) return { query: `cid:${cid}`, embedSrc: `https://www.google.com/maps?cid=${cid}&z=17&t=k&output=embed`, href: `https://www.google.com/maps?cid=${cid}` };
  const fromSaved = mapUrl ? fromLink(mapUrl) : null;
  // Of the address, the building and the city are what a map can find; the floor and the office number only get in the way.
  const fromAddress = [address[0], address[address.length - 1]].filter(Boolean).join(", ");
  const query = fromSaved ?? (fromAddress || "Addis Ababa, Ethiopia");
  const encoded = encodeURIComponent(query);
  const webLink = mapUrl && /^https?:\/\//i.test(mapUrl) ? mapUrl : null;
  return {
    query,
    // `t=k` is Google's satellite ("Earth") imagery with the street names and places drawn over it.
    embedSrc: `https://www.google.com/maps?q=${encoded}&z=17&t=k&output=embed`,
    href: fromSaved || !webLink ? `https://www.google.com/maps/dir/?api=1&destination=${encoded}` : webLink,
  };
}
