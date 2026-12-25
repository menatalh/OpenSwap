import "./environment.js";
import express from "express";
import OpenAI from "openai";
import { readFile } from "node:fs/promises";

// Create the Express app for our backend server.
const app = express();

// Initialize an OpenAI client for your provider using env vars
const client = new OpenAI({
  apiKey: process.env.AI_KEY,
  baseURL: process.env.AI_URL,
})

const systemPrompt = `You are OpenSwap, an AI assistant that helps users find open-source
alternatives to popular software.

User the get_open_source_news tool before recommending software in case recent news would change
your answer.`;


const userPrompt = 
  "I want to replace Calendly for our team. We need SSO authentication and source code access.";

const tools = [
  {
    type: "function",
    name: "get_open_source_news",
    description: "Retrieves recent news about open source software",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  }
];

async function getOpenSourceNews() {
  const rawNews = await readFile(
    new URL("./news.json", import.meta.url),
    "utf8"
  );
  return JSON.parse(rawNews);
}

async function runAgent() {
  // Keep a running input content array so later turns can see earlier output.
  const inputContext = [{ role: "user", content: userPrompt }];
  const maxTurns = 5;

  let turnCounter = 0 ;

  while (turnCounter < maxTurns) {
    console.log(`Turn ${turnCounter + 1}`)
    turnCounter++;

    const turnResponse = await client.responses.create({
      model: process.env.AI_MODEL,
      instructions: systemPrompt,
      input: inputContext,
      tools: tools,
      // Groq's on-demand tier caps output at 1000 tokens/min; stay under it.
      max_output_tokens: 800,
    });

    const latestOutputItem = turnResponse.output.at(-1);

    if (latestOutputItem.type === "message") {
      console.log(turnResponse.output_text)
      return;
    }

    if (latestOutputItem.type === "function_call") {
      console.log(`Tool call requested: ${latestOutputItem.name}`)

      if (latestOutputItem.name === "get_open_source_news") {

        // Push the original function_call into inputContext.
        inputContext.push(latestOutputItem)

        // Run the tool locally
        const openSourceNews = await getOpenSourceNews();
        console.log(openSourceNews);
        console.log(`get_open_source_news returned ${openSourceNews.length} items`)

        // Push a function_call_output object into inputContext
        inputContext.push({
          type: "function_call_output", 
          call_id: latestOutputItem.call_id,
          output: JSON.stringify(openSourceNews)
        })
      }
      continue;
    }
    
    console.log("Latest item type:", latestOutputItem?.type ?? "none")
  }

  console.log("Max turns reached before the model returned a final answer.");
}

// Run the agent when the frontend calls this backend route.
app.post("/api/agent", async (_req, res) => {
  try {
    await runAgent();
    res.json({ status: "ok" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Something went wrong. Please try again." });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Demo server running at http://localhost:${PORT}`);
});
