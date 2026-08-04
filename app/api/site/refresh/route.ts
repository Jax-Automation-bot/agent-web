export async function POST(request: Request) {
  const payload = await request.json().catch(() => ({}));
  return Response.json({
    ok: true,
    event: "page_refresh",
    payload,
    message: "Refresh API placeholder ready",
    timestamp: new Date().toISOString(),
  });
}
