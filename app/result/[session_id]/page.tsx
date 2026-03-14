"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface DebateResult {
  verdict: "SHIP" | "SKIP";
  optimist_opening: string;
  skeptic_response: string;
  optimist_rebuttal: string;
  skeptic_final: string;
  final_verdict: string;
  key_points: string[];
  idea: string;
}

export default function ResultPage() {
  const params = useParams();
  const sessionId = params.session_id as string;

  const [result, setResult] = useState<DebateResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const fetchResult = async () => {
      try {
        const res = await fetch(`/api/result/${sessionId}`);

        if (res.ok) {
          const data = await res.json();
          setResult(data);
          setLoading(false);
          return;
        }

        if (res.status === 404 && attempts < 1) {
          // Not ready yet, poll
          setAttempts((a) => a + 1);
          timeoutId = setTimeout(fetchResult, 3000);
        } else if (res.status === 404) {
          setError("Session not found. Please check your link or try again.");
          setLoading(false);
        } else {
          const data = await res.json();
          setError(data.error || "Failed to load result");
          setLoading(false);
        }
      } catch {
        if (attempts < 5) {
          setAttempts((a) => a + 1);
          timeoutId = setTimeout(fetchResult, 3000);
        } else {
          setError("Connection error. Please refresh the page.");
          setLoading(false);
        }
      }
    };

    fetchResult();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const tweetText = result
    ? `I described my startup idea and the AI judges said ${result.verdict === "SHIP" ? "SHIP IT ✅" : "SKIP IT ❌"} — try yours at shiporskip.com #startups #buildinpublic`
    : "";

  const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6">
        <nav className="fixed top-0 left-0 right-0 border-b border-gray-100 px-6 py-4 bg-white">
          <div className="max-w-4xl mx-auto">
            <a href="/" className="text-xl font-bold flex items-center gap-2">
              <span>⚖️</span>
              <span>Ship or Skip</span>
            </a>
          </div>
        </nav>

        <div className="text-center mt-16">
          <div className="text-7xl mb-6">
            <span className="gavel-animate inline-block">🔨</span>
          </div>
          <h2 className="text-2xl font-bold mb-3">The judges are deliberating...</h2>
          <p className="text-gray-500 mb-8">This usually takes about 30-60 seconds.</p>
          <div className="flex items-center justify-center gap-1.5">
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6">
        <nav className="fixed top-0 left-0 right-0 border-b border-gray-100 px-6 py-4 bg-white">
          <div className="max-w-4xl mx-auto">
            <a href="/" className="text-xl font-bold flex items-center gap-2">
              <span>⚖️</span>
              <span>Ship or Skip</span>
            </a>
          </div>
        </nav>
        <div className="text-center mt-16">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <a
            href="/"
            className="inline-block py-3 px-6 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-700 transition-colors"
          >
            Try Another Idea
          </a>
        </div>
      </div>
    );
  }

  if (!result) return null;

  const isShip = result.verdict === "SHIP";

  return (
    <main className="min-h-screen bg-white">
      <nav className="border-b border-gray-100 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <a href="/" className="text-xl font-bold flex items-center gap-2">
            <span>⚖️</span>
            <span>Ship or Skip</span>
          </a>
          <a
            href="/"
            className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
          >
            Try Another Idea →
          </a>
        </div>
      </nav>

      {/* Verdict Banner */}
      <section
        className={`py-16 px-6 text-center ${
          isShip ? "bg-green-50" : "bg-red-50"
        }`}
      >
        <div className="max-w-3xl mx-auto">
          <div className="text-sm text-gray-500 mb-4 italic">
            &ldquo;{result.idea}&rdquo;
          </div>

          <div
            className={`verdict-pulse inline-block text-7xl md:text-9xl font-black tracking-tighter mb-4 ${
              isShip ? "text-green-500" : "text-red-500"
            }`}
          >
            {isShip ? "SHIP IT" : "SKIP IT"}
          </div>

          <div className="text-5xl mb-6">{isShip ? "✅" : "❌"}</div>

          <p className="text-lg text-gray-700 max-w-2xl mx-auto leading-relaxed">
            {result.final_verdict}
          </p>
        </div>
      </section>

      {/* The Debate */}
      <section className="max-w-3xl mx-auto px-6 py-12">
        <h2 className="text-2xl font-bold mb-8 text-center">⚖️ The Debate</h2>

        <div className="space-y-4">
          {/* Optimist Opening */}
          <div className="fade-in-up fade-in-up-delay-1 flex gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-lg">
              🟢
            </div>
            <div className="flex-1 bg-green-50 border border-green-200 rounded-2xl p-5">
              <div className="text-xs font-bold text-green-700 uppercase tracking-wide mb-2">
                VC Optimist — Opening Argument
              </div>
              <p className="text-gray-800 leading-relaxed">{result.optimist_opening}</p>
            </div>
          </div>

          {/* Skeptic Response */}
          <div className="fade-in-up fade-in-up-delay-2 flex gap-4 flex-row-reverse">
            <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-lg">
              🔴
            </div>
            <div className="flex-1 bg-red-50 border border-red-200 rounded-2xl p-5">
              <div className="text-xs font-bold text-red-700 uppercase tracking-wide mb-2">
                Pragmatist Skeptic — Response
              </div>
              <p className="text-gray-800 leading-relaxed">{result.skeptic_response}</p>
            </div>
          </div>

          {/* Optimist Rebuttal */}
          <div className="fade-in-up fade-in-up-delay-3 flex gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-lg">
              🟢
            </div>
            <div className="flex-1 bg-green-50 border border-green-200 rounded-2xl p-5">
              <div className="text-xs font-bold text-green-700 uppercase tracking-wide mb-2">
                VC Optimist — Rebuttal
              </div>
              <p className="text-gray-800 leading-relaxed">{result.optimist_rebuttal}</p>
            </div>
          </div>

          {/* Skeptic Final */}
          <div className="fade-in-up fade-in-up-delay-4 flex gap-4 flex-row-reverse">
            <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-lg">
              🔴
            </div>
            <div className="flex-1 bg-red-50 border border-red-200 rounded-2xl p-5">
              <div className="text-xs font-bold text-red-700 uppercase tracking-wide mb-2">
                Pragmatist Skeptic — Final Word
              </div>
              <p className="text-gray-800 leading-relaxed">{result.skeptic_final}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Points */}
      <section className={`py-12 px-6 ${isShip ? "bg-green-50" : "bg-red-50"}`}>
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 text-center">
            {isShip ? "🚀 Key Opportunities" : "⚠️ Key Risks"}
          </h2>
          <ul className="space-y-3 max-w-xl mx-auto">
            {result.key_points.map((point, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span
                  className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold mt-0.5 ${
                    isShip ? "bg-green-500" : "bg-red-500"
                  }`}
                >
                  {i + 1}
                </span>
                <p className="text-gray-700">{point}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Share & CTA */}
      <section className="max-w-3xl mx-auto px-6 py-12 text-center">
        <h2 className="text-xl font-bold mb-6">Share Your Verdict</h2>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href={tweetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 py-3 px-6 bg-black text-white font-bold rounded-xl hover:bg-gray-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.74l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            Share on X
          </a>

          <a
            href="/"
            className="inline-flex items-center justify-center gap-2 py-3 px-6 bg-gray-100 text-gray-900 font-bold rounded-xl hover:bg-gray-200 transition-colors"
          >
            Try Another Idea →
          </a>
        </div>

        <p className="text-xs text-gray-400 mt-6">
          Results are permanent — bookmark this URL to come back to your verdict.
        </p>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        <div className="max-w-4xl mx-auto px-6">
          <p>⚖️ Ship or Skip — Honest AI verdicts for startup ideas</p>
        </div>
      </footer>
    </main>
  );
}
