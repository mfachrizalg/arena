import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const url = "http://localhost/api/keepalive";

describe("GET /api/keepalive", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("rejects a wrong bearer token", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    const res = await GET(new Request(url, { headers: { authorization: "Bearer wrong" } }));
    expect(res.status).toBe(401);
  });

  it("fails closed when CRON_SECRET is unset", async () => {
    vi.stubEnv("CRON_SECRET", "");
    const res = await GET(new Request(url, { headers: { authorization: "Bearer " } }));
    expect(res.status).toBe(401);
  });
});
