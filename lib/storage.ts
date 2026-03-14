import { promises as fs } from "fs";
import path from "path";

const IDEAS_DIR = "/tmp/ship-or-skip-ideas";
const RESULTS_DIR = "/tmp/ship-or-skip-results";

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

export async function saveIdea(sessionId: string, idea: string) {
  await ensureDir(IDEAS_DIR);
  const filePath = path.join(IDEAS_DIR, `${sessionId}.json`);
  await fs.writeFile(filePath, JSON.stringify({ idea, createdAt: new Date().toISOString() }));
}

export async function loadIdea(sessionId: string): Promise<string | null> {
  try {
    const filePath = path.join(IDEAS_DIR, `${sessionId}.json`);
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data).idea;
  } catch {
    return null;
  }
}

export async function saveResult(sessionId: string, result: unknown) {
  await ensureDir(RESULTS_DIR);
  const filePath = path.join(RESULTS_DIR, `${sessionId}.json`);
  await fs.writeFile(filePath, JSON.stringify({ ...result as object, completedAt: new Date().toISOString() }));
}

export async function loadResult(sessionId: string): Promise<unknown | null> {
  try {
    const filePath = path.join(RESULTS_DIR, `${sessionId}.json`);
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch {
    return null;
  }
}
