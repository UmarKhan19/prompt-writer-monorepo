const mastraBaseUrl = process.env.MASTRA_API_URL ?? "http://localhost:4111";

export async function POST(req: Request) {
  const body = await req.text();

  const upstream = await fetch(`${mastraBaseUrl}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.MASTRA_SERVICE_API_KEY && {
        Authorization: `Bearer ${process.env.MASTRA_SERVICE_API_KEY}`,
      }),
    },
    body,
    signal: req.signal,
  });

  if (!upstream.ok) {
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: { "Content-Type": "text/plain" },
    });
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type":
        upstream.headers.get("Content-Type") ?? "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
