// Loaded with node --require in just the CLI subprocesses that exercise the API.
// Keep the SDK's default fetch transport even on machines with a proxy.
process.env.NO_PROXY = "*";

globalThis.fetch = async (url, init) => {
  if (url === "https://registry.npmjs.org/deepcitation/latest") return new Response(null, { status: 404 });
  if (init?.method !== "POST" || !new Headers(init.headers).get("Authorization")?.startsWith("Bearer sk-dc-")) {
    throw new Error("Expected an authenticated POST");
  }
  const body = JSON.parse(init.body);
  if (url === "https://api.deepcitation.com/prepareAttachments") {
    if (body.url === "https://example.com") throw new TypeError("fetch failed: ENOTFOUND fixture.invalid");
    if (body.url === process.argv[3]) {
      return Response.json({ error: { message: "Fixture rejected URL" } }, { status: 400 });
    }
  }
  if (url === "https://api.deepcitation.com/verifyCitations" && body.data?.attachmentId === "att-1") {
    const entries = Object.entries(body.data.citations);
    if (entries.length === 1) {
      const [[key, citation]] = entries;
      return Response.json({ verifications: { [key]: { status: "found", attachmentId: "att-1", citation } } });
    }
  }
  throw new Error("Unexpected CLI request");
};
