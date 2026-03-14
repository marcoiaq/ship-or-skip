import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { saveIdea } from "@/lib/storage";
import { randomBytes } from "crypto";

export async function POST(req: NextRequest) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-02-25.clover",
  });

  try {
    const { idea } = await req.json();

    if (!idea || typeof idea !== "string" || idea.trim().length < 10) {
      return NextResponse.json({ error: "Invalid idea" }, { status: 400 });
    }

    const sessionId = randomBytes(16).toString("hex");
    await saveIdea(sessionId, idea.trim());

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || `https://${req.headers.get("host")}`;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Ship or Skip — AI Startup Verdict",
              description: "Two AI judges debate your startup idea. Clear SHIP or SKIP verdict.",
            },
            unit_amount: 500, // $5.00
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${baseUrl}/result/${sessionId}?status=success`,
      cancel_url: `${baseUrl}/?cancelled=true`,
      metadata: {
        session_id: sessionId,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 });
  }
}
