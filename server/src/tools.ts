import { z } from "zod";
import { tool } from "ai";
import {
  listProjectFiles as fetchList,
  readProjectFile as fetchRead,
  writeProjectFile as fetchWrite,
  deleteProjectFile as fetchDelete,
} from "./projectFiles.js";

export const listProjectFiles = tool({
  description: "List all files in the project with their content.",
  inputSchema: z.object({}),
  execute: async () => {
    console.log("Calling listProjectFiles tool");
    return await fetchList();
  },
});

export const readProjectFile = tool({
  description: "Read the content of a specific file inside the project.",
  inputSchema: z.object({
    path: z.string().describe("The relative path of the file to read (e.g., 'src/App.tsx')"),
  }),
  execute: async ({ path }: { path: string }) => {
    console.log("Calling readProjectFile tool for:", path);
    const content = await fetchRead(path);
    return { path, content };
  },
});

export const writeProjectFile = tool({
  description: "Write content to a file inside the project, or create it if it doesn't exist.",
  inputSchema: z.object({
    path: z.string().describe("The relative path of the file to write (e.g., 'src/App.tsx')"),
    content: z.string().describe("The full content of the file."),
  }),
  execute: async ({ path, content }: { path: string; content: string }) => {
    console.log("Calling writeProjectFile tool for:", path);
    await fetchWrite(path, content);
    return { success: true, message: `Wrote content to ${path}` };
  },
});

export const deleteProjectFile = tool({
  description: "Delete a file from the project.",
  inputSchema: z.object({
    path: z.string().describe("The relative path of the file to delete (e.g., 'src/temp.txt')"),
  }),
  execute: async ({ path }: { path: string }) => {
    console.log("Calling deleteProjectFile tool for:", path);
    await fetchDelete(path);
    return { success: true, message: `Deleted ${path}` };
  },
});
