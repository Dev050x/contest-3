import { generateText, ModelMessage, stepCountIs } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { messageHistory, systemPrompt } from "./index.js";
import {
  listProjectFiles,
  readProjectFile,
  writeProjectFile,
  deleteProjectFile,
} from "./tools.js";

const apiKey =
  process.env.GEMINI_API_KEY ??
  "hardcore api key here";
const modelName = process.env.GEMINI_MODEL ?? "gemini-3.5-flash";

const customOpenAI = createGoogleGenerativeAI({
  apiKey,
});

export async function generateWithOpenAi(prompt: string): Promise<string> {
  const { text } = await generateText({
    model: customOpenAI(modelName),
    prompt: prompt,
    system: systemPrompt,
  });
  return text ?? "";
}

export async function runAgentLoop(userMessage: string): Promise<void> {
  messageHistory.push({
    role: "user",
    content: userMessage,
    createdAt: Date.now().toString(),
  });

  const messages: ModelMessage[] = messageHistory.map((msg) => ({
    role: msg.role,
    content: msg.content,
  }));
  const { text } = await generateText({
    model: customOpenAI(modelName),
    system: `${systemPrompt}
You have access to the project files and tools to modify them.
When a user asks for updates:
1. Examine the project files.
2. Modify files using the writeProjectFile tool to implement the request.
3. Verify your changes.
4. Give a brief, helpful summary of the changes you made as your final response.`,
    messages: messages,
    tools: {
      listProjectFiles,
      readProjectFile,
      writeProjectFile,
      deleteProjectFile,
    },
    stopWhen: stepCountIs(100),
  });


  messageHistory.push({
    role: "assistant",
    content: text ?? "I have updated the project files as requested.",
    createdAt: Date.now().toString(),
  });
}
