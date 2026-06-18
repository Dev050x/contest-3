import "dotenv/config";
import cors from "cors";
import express from "express";
import { listProjectFiles } from "./projectFiles.js";
import type { Message } from "./types.js";
import { generateWithOpenAi, runAgentLoop } from "./gemini.js";

const app = express();
const port = Number(process.env.PORT ?? 8787);
const previewUrl = process.env.PROJECT_PREVIEW_URL ?? "http://localhost:5174";
export const messageHistory: Message[] = [];

export const systemPrompt =
  "You are helping update the React project in the project folder.";

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

app.get("/api/project", async (_request, response) => {
  const files = await listProjectFiles();
  const filePaths = files.map((file) => file.path).join(", ");
  const text = await generateWithOpenAi(
    `Create a brief 1-sentence summary of this project based on these files: ${filePaths}. Keep it short.`,
  );

  response.json({
    summary: text,
    messageHistory,
    files,
    updatedAt: new Date().toISOString(),
    previewUrl,
  });
});

app.post("/api/messages", async (request, response) => {
  const { message } = request.body;
  await runAgentLoop(message);

  const files = await listProjectFiles();
  const filePaths = files.map((file) => file.path).join(", ");
  const summary = await generateWithOpenAi(
    `Create a brief 1-sentence summary of this project based on these files: ${filePaths}. Keep it short.`,
  );

  response.json({
    summary,
    messageHistory,
    files,
    updatedAt: new Date().toISOString(),
    previewUrl,
  });
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
