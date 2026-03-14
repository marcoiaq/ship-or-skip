import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { loadIdea, saveResult } from "@/lib/storage";
import { runDebate } from "@/lib/gemini";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-02-25.clover",
});

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  let event: Stripe.Event;

  try {
    // If webhook secret is set, verify signature
    if (process.env.STRIPE_WEBHOOK_SECRET && sig) {
      event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } else {
      // For development/testing without webhook secret
      event = JSON.parse(body) as Stripe.Event;
    }
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const sessionId = session.metadata?.session_id;

    if (!sessionId) {
      console.error("No session_id in metadata");
      return NextResponse.json({ received: true });
    }

    try {
      const idea = await loadIdea(sessionId);
      if (!idea) {
        console.error(`No idea found for session ${sessionId}`);
        return NextResponse.json({ received: true });
      }

      const result = await runDebate(idea);
      await saveResult(sessionId, { ...result, idea });

      console.log(`Debate completed for session ${sessionId}: ${result.verdict}`);
    } catch (error) {
      console.error(`Failed to process debate for session ${sessionId}:`, error);
    }
  }

  return NextResponse.json({ received: true });
}
