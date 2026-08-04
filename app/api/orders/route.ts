export async function POST(request: Request) {
  const payload = await request.json().catch(() => ({}));
  return Response.json({
    ok: true,
    orderId: `DEMO-${Date.now()}`,
    status: "pending_confirmation",
    payload,
    message: "Order API placeholder ready; no payment has been created",
  });
}
