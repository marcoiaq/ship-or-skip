"use client";

import { useState } from "react";

const EXAMPLE_VERDICTS = [
  {
    verdict: "SHIP",
    idea: "An app that lets restaurants auction off last-minute empty tables at a discount 30 minutes before service.",
    optimist: "Massive untapped market — restaurants lose thousands weekly on empty seats. DoorDash doesn't solve this. First-mover advantage in a $900B industry.",
    skeptic: "Restaurants hate discounting; it devalues the brand. Yelp tried something similar and failed. Operations are a nightmare.",
    conclusion: "The pain point is real and the timing dynamic creates urgency. SHIP IT — start with 5 restaurants in one city.",
  },
  {
    verdict: "SKIP",
    idea: "A social network for pet owners where pets have their own profiles and 'paw' each other's posts.",
    optimist: "Pet industry is $150B and growing. Emotional connection to pets is strong. Could monetize with pet product ads.",
    skeptic: "Instagram already does this better. Zero switching cost from existing platforms. You'd be fighting Meta with no moat.",
    conclusion: "No defensible differentiation from existing social media. Pet owners already share on Instagram. SKIP IT — unless you have a radical new angle.",
  },
  {
    verdict: "SHIP",
    idea: "A browser extension that automatically mutes political content on social media during election season.",
    optimist: "Mental health angle + election fatigue is massive. Simple B2C, easy viral loop, could charge $3/month easily.",
    skeptic: "Sounds like a meme product. Platform APIs change constantly. Hard to sustain. Users won't pay for this.",
    conclusion: "Surprising SHIP — mental health and digital wellness is a real category. Low build cost, high demand around elections. Launch free, monetize premium.",
  },
];

export default function HomePage() {
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim() || idea.trim().length < 20) {
      setError("Please describe your idea in at least 20 characters.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: idea.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      window.location.href = data.url;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <a href="/" className="text-xl font-bold flex items-center gap-2">
            <span>⚖️</span>
            <span>Ship or Skip</span>
          </a>
          <span className="text-sm text-gray-500">AI-powered startup verdict</span>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-3xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-gray-100 rounded-full px-4 py-1.5 text-sm text-gray-600 mb-6">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse inline-block"></span>
          Judges are in session
        </div>

        <h1 className="text-5xl md:text-6xl font-black tracking-tight mb-4 leading-tight">
          Is Your Startup Idea<br />
          <span className="text-green-500">Worth Building?</span>
        </h1>

        <p className="text-xl text-gray-600 mb-10 max-w-xl mx-auto">
          Two AI judges debate it. You get a verdict in 60 seconds.{" "}
          <span className="font-semibold text-gray-900">$5.</span>
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
          <div className="relative">
            <textarea
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Describe your idea in 1-3 sentences... e.g. 'An app that lets you split restaurant bills by what each person actually ordered, using AI receipt scanning.'"
              className="w-full h-36 p-5 text-base border-2 border-gray-200 rounded-2xl resize-none focus:outline-none focus:border-gray-900 transition-colors placeholder-gray-400"
              disabled={loading}
            />
            <div className="absolute bottom-3 right-3 text-xs text-gray-400">
              {idea.length} chars
            </div>
          </div>

          {error && (
            <p className="text-red-500 text-sm mt-2 text-left">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !idea.trim()}
            className="mt-4 w-full py-4 px-8 bg-gray-900 text-white font-bold text-lg rounded-xl hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
          >
            {loading ? "Redirecting to checkout..." : "Get Your Verdict → $5"}
          </button>

          <p className="text-xs text-gray-400 mt-3">
            Secure payment via Stripe. One-time charge. No subscription.
          </p>
        </form>

        {/* Trust signals */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-10 text-sm text-gray-500">
          <span>🔒 Secure checkout</span>
          <span>⚡ Results in ~60s</span>
          <span>🤖 Powered by Gemini AI</span>
          <span>📱 Shareable verdict card</span>
        </div>
      </section>

      {/* Divider */}
      <div className="border-t border-gray-100 max-w-4xl mx-auto"></div>

      {/* Example Verdicts */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-center mb-2">See It In Action</h2>
        <p className="text-gray-500 text-center mb-10">Real debates. Real verdicts. No sugarcoating.</p>

        <div className="grid md:grid-cols-3 gap-6">
          {EXAMPLE_VERDICTS.map((ex, i) => (
            <div
              key={i}
              className={`rounded-2xl border-2 p-6 ${
                ex.verdict === "SHIP"
                  ? "border-green-200 bg-green-50"
                  : "border-red-200 bg-red-50"
              }`}
            >
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold mb-4 ${
                  ex.verdict === "SHIP"
                    ? "bg-green-500 text-white"
                    : "bg-red-500 text-white"
                }`}
              >
                {ex.verdict === "SHIP" ? "✅ SHIP IT" : "❌ SKIP IT"}
              </div>

              <p className="text-sm font-medium text-gray-800 mb-4 italic">
                &ldquo;{ex.idea}&rdquo;
              </p>

              <div className="space-y-3 text-xs">
                <div className="bg-white/70 rounded-lg p-3">
                  <span className="font-bold text-green-700">🟢 Optimist:</span>{" "}
                  <span className="text-gray-600">{ex.optimist}</span>
                </div>
                <div className="bg-white/70 rounded-lg p-3">
                  <span className="font-bold text-red-700">🔴 Skeptic:</span>{" "}
                  <span className="text-gray-600">{ex.skeptic}</span>
                </div>
                <div className="bg-white/70 rounded-lg p-3">
                  <span className="font-bold text-gray-800">⚖️ Verdict:</span>{" "}
                  <span className="text-gray-600">{ex.conclusion}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold mb-10">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "1", title: "Describe Your Idea", desc: "1-3 sentences is all we need. No deck required." },
              { step: "2", title: "Pay $5", desc: "Secure Stripe checkout. One-time. No subscription." },
              { step: "3", title: "Get the Verdict", desc: "Two AI judges debate your idea. Clear SHIP or SKIP ruling." },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-10 h-10 bg-gray-900 text-white rounded-full flex items-center justify-center font-bold mx-auto mb-3">
                  {s.step}
                </div>
                <h3 className="font-bold mb-1">{s.title}</h3>
                <p className="text-sm text-gray-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        <div className="max-w-4xl mx-auto px-6">
          <p>⚖️ Ship or Skip — Honest AI verdicts for startup ideas</p>
          <p className="mt-1">Built for founders who want the truth, not validation.</p>
        </div>
      </footer>
    </main>
  );
}
