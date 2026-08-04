export async function POST(request: Request) {
  const payload = await request.json().catch(() => ({}));
  return Response.json({
    ok: true,
    event: "ui_action",
    payload,
    message: "Button action API placeholder ready",
    timestamp: new Date().toISOString(),
  });
}
