import { NextRequest, NextResponse } from "next/server";

const OWNER_EMAIL = "krushnaade941@gmail.com";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const topic = typeof body?.topic === "string" ? body.topic.trim() : "Feedback";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: "Please fill in your name, email, and message." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const subject = `[Jeevan Chakra · ${topic}] Message from ${name}`;

    // 1. Optional Resend API (if RESEND_API_KEY is configured in Vercel)
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Jeevan Chakra <onboarding@resend.dev>",
          to: [OWNER_EMAIL],
          reply_to: email,
          subject,
          text: `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`,
        }),
      });
      if (res.ok) {
        return NextResponse.json({ ok: true, provider: "resend" });
      }
    }

    // 2. Optional Web3Forms API (if WEB3FORMS_ACCESS_KEY is configured)
    const web3Key = process.env.WEB3FORMS_ACCESS_KEY;
    if (web3Key) {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: web3Key,
          name,
          email,
          subject,
          message: `Topic: ${topic}\n\n${message}`,
        }),
      });
      if (res.ok) {
        return NextResponse.json({ ok: true, provider: "web3forms" });
      }
    }

    // 3. Built-in FormSubmit.co AJAX endpoint (forward browser Origin/Referer)
    const origin = req.headers.get("origin") || "https://jeevan-chakra.vercel.app";
    const referer = req.headers.get("referer") || `${origin}/`;
    const fsRes = await fetch(`https://formsubmit.co/ajax/${OWNER_EMAIL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: origin,
        Referer: referer,
      },
      body: JSON.stringify({
        name,
        email,
        _replyto: email,
        _subject: subject,
        topic,
        message,
      }),
      signal: AbortSignal.timeout(3500),
    });

    const fsData = await fsRes.json().catch(() => null);
    if (fsRes.ok && (fsData?.success === "true" || fsData?.success === true)) {
      return NextResponse.json({ ok: true, provider: "formsubmit" });
    }

    return NextResponse.json(
      {
        ok: false,
        error:
          (typeof fsData?.message === "string" && fsData.message) ||
          "Server relay unavailable right now. Please try Send via Gmail or Open in Email App below.",
      },
      { status: 502 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unexpected error sending message." },
      { status: 500 }
    );
  }
}
