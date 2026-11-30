import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ revalidateTag: vi.fn() }));
vi.mock("next/cache", () => ({ revalidateTag: mocks.revalidateTag }));

import { POST } from "./route";

const DEVELOPMENT_SECRET = "jebel-development-revalidate-secret";
const call = (secret: string | null, body: unknown = { tags: ["gallery"] }) =>
  POST(new Request("http://localhost/api/revalidate", { method: "POST", headers: { "content-type": "application/json", ...(secret ? { "x-revalidate-secret": secret } : {}) }, body: JSON.stringify(body) }));

describe("POST /api/revalidate", () => {
  beforeEach(() => mocks.revalidateTag.mockClear());
  afterEach(() => vi.unstubAllEnvs());

  it("is closed until a secret is set (production, tests)", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("REVALIDATE_SECRET", "");
    expect((await call(DEVELOPMENT_SECRET)).status).toBe(401);
    expect((await call(null)).status).toBe(401);
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });

  it("expires each tag at once, so the next visit shows the change", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("REVALIDATE_SECRET", "a-long-shared-secret");
    const response = await call("a-long-shared-secret", { tags: ["gallery", "site"] });
    expect(response.status).toBe(200);
    expect(mocks.revalidateTag.mock.calls).toEqual([["gallery", { expire: 0 }], ["site", { expire: 0 }]]);
  });

  it("refuses a wrong secret and a malformed body", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("REVALIDATE_SECRET", "a-long-shared-secret");
    expect((await call("another-long-secret!")).status).toBe(401);
    expect((await call("a-long-shared-secret", { tags: [] })).status).toBe(400);
    expect((await call("a-long-shared-secret", { tags: [42] })).status).toBe(400);
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });

  it("falls back to the built-in secret only in development (also when .env has the variable empty), and an explicit secret wins", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("REVALIDATE_SECRET", "");
    expect((await call(DEVELOPMENT_SECRET)).status).toBe(200);
    vi.stubEnv("REVALIDATE_SECRET", "a-long-shared-secret");
    expect((await call(DEVELOPMENT_SECRET)).status).toBe(401);
    expect((await call("a-long-shared-secret")).status).toBe(200);
  });
});
