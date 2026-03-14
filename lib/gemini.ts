import { GoogleGenerativeAI } from "@google/generative-ai";

export interface DebateResult {
  verdict: "SHIP" | "SKIP";
  optimist_opening: string;
  skeptic_response: string;
  optimist_rebuttal: string;
  skeptic_final: string;
  final_verdict: string;
  key_points: string[];
}

export async function runDebate(idea: string): Promise<DebateResult> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `You are running a debate between two judges evaluating startup ideas.
- Judge 1 (VC Optimist): Finds the upside, market opportunity, why this could be huge
- Judge 2 (Pragmatist Skeptic): Points out real obstacles, competition, execution challenges

Evaluate this startup idea: ${idea}

Return ONLY valid JSON (no markdown, no code blocks, just raw JSON):
{
  "verdict": "SHIP" or "SKIP",
  "optimist_opening": "2-3 sentences arguing FOR the idea",
  "skeptic_response": "2-3 sentences arguing AGAINST",
  "optimist_rebuttal": "1-2 sentences pushing back on skeptic",
  "skeptic_final": "1-2 sentences final word from skeptic",
  "final_verdict": "2-3 sentence conclusion explaining the verdict",
  "key_points": ["point 1", "point 2", "point 3"]
}

key_points should be risks if SKIP, opportunities if SHIP.`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();

  // Strip any markdown code blocks if present
  const cleaned = text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();

  return JSON.parse(cleaned) as DebateResult;
}
