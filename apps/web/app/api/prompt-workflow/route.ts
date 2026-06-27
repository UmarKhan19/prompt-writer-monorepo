const mastraBaseUrl = process.env.MASTRA_API_URL ?? "http://localhost:4111";

export async function POST(req: Request) {
  const upstream = await fetch(`${mastraBaseUrl}/prompt-workflow`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.MASTRA_SERVICE_API_KEY && {
        Authorization: `Bearer ${process.env.MASTRA_SERVICE_API_KEY}`,
      }),
    },
    body: await req.text(),
    signal: req.signal,
  });

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type":
        upstream.headers.get("Content-Type") ?? "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
