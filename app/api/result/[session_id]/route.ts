import { NextRequest, NextResponse } from "next/server";
import { loadResult, loadIdea, saveResult } from "@/lib/storage";
import { runDebate } from "@/lib/gemini";

export async function GET(
  _req: NextRequest,
  { params }: { params: { session_id: string } }
) {
  const { session_id } = params;

  if (!session_id || !/^[a-f0-9]{32}$/.test(session_id)) {
    return NextResponse.json({ error: "Invalid session ID" }, { status: 400 });
  }

  // Try to load existing result
  const existingResult = await loadResult(session_id);
  if (existingResult) {
    return NextResponse.json(existingResult);
  }

  // Fallback: run Gemini on-demand if webhook hasn't fired yet
  const idea = await loadIdea(session_id);
  if (!idea) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  try {
    const result = await runDebate(idea);
    const fullResult = { ...result, idea };
    await saveResult(session_id, fullResult);
    return NextResponse.json(fullResult);
  } catch (error) {
    console.error("On-demand debate failed:", error);
    return NextResponse.json({ error: "Failed to generate debate" }, { status: 500 });
  }
}
