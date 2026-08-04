export async function GET() {
  return Response.json({
    ok: true,
    event: "page_open",
    message: "Bootstrap API placeholder ready",
    timestamp: new Date().toISOString(),
  });
}
