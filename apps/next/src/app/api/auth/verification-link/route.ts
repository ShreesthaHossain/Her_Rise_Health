import { NextResponse } from "next/server";

type LinkBody = {
  email?: string;
  password?: string;
  displayName?: string;
};

export async function POST(request: Request) {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  const hostname = host.split(":")[0];
  if (hostname !== "localhost" && hostname !== "127.0.0.1") {
    return NextResponse.json(
      { error: "A verification link can be prepared on this page only while the app is running on this computer." },
      { status: 403 },
    );
  }

  let body: LinkBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The verification link could not be prepared." }, { status: 400 });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  const displayName = (body.displayName ?? "").trim();
  if (!email.includes("@") || password.length < 8) {
    return NextResponse.json({ error: "The verification link could not be prepared." }, { status: 400 });
  }

  const api = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
  let response: Response;
  try {
    response = await fetch(`${api.replace(/\/$/, "")}/api/v1/auth/verification-link`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName }),
    });
  } catch {
    return NextResponse.json({ error: "The account API is not running, so the verification link could not be prepared." }, { status: 503 });
  }

  const payload = (await response.json().catch(() => ({}))) as { tokenHash?: string; type?: string; detail?: string; error?: string };
  if (!response.ok || !payload.tokenHash) {
    const message = payload.error || payload.detail || "The verification link could not be prepared.";
    return NextResponse.json({ error: message }, { status: response.status || 400 });
  }
  return NextResponse.json({
    tokenHash: payload.tokenHash,
    type: payload.type === "magiclink" ? "magiclink" : "signup",
  });
}
