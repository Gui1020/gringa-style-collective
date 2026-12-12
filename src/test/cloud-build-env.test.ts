import { describe, expect, it } from "vitest";
import { cloudBrowserDefines } from "../../cloud-build-env";

describe("Cloud browser build configuration", () => {
  it("rejects a build with no public browser connection even if server credentials exist", () => {
    expect(() => cloudBrowserDefines({ SUPABASE_URL: "https://server.example", SUPABASE_PUBLISHABLE_KEY: "server-key" })).toThrow("VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY");
  });
  it("requires the public browser key", () => {
    expect(() => cloudBrowserDefines({ VITE_SUPABASE_URL: "https://public.example" })).toThrow("VITE_SUPABASE_PUBLISHABLE_KEY");
  });
  it("includes only public connection values in browser definitions", () => {
    expect(cloudBrowserDefines({ VITE_SUPABASE_URL: "https://public.example", VITE_SUPABASE_PUBLISHABLE_KEY: "public-key", SUPABASE_SERVICE_ROLE_KEY: "private-test-value" })).toEqual({
      "import.meta.env.VITE_SUPABASE_URL": '"https://public.example"',
      "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": '"public-key"',
    });
  });
});