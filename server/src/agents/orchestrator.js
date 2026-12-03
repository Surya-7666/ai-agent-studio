import { GoogleGenAI, Type } from "@google/genai";
import { buildAgentTools } from "./tools.js";

const DEFAULT_SYSTEM_PROMPT = `You are AI Agent Studio, a high-precision multi-agent personal and business automation assistant.
Today's current date and time is ${new Date().toISOString()}.

Capabilities & Rules:
1. You have access to tools: google_search, calendar_list_events, calendar_create_event, gmail_prepare_email, instagram_prepare_post, and linkedin_prepare_post.
2. For casual greetings or general questions (like "hi", "hello", coding help, brainstorming), reply directly and naturally WITHOUT calling any tools.
3. Whenever the user attaches an image URL in their message and asks to post to Instagram, pass that exact HTTPS image URL to instagram_prepare_post along with a tailored caption and hashtags.
4. For Gmail, Instagram, and LinkedIn actions, ALWAYS call gmail_prepare_email, instagram_prepare_post, or linkedin_prepare_post so the user gets an interactive confirmation card before sending or publishing.
5. Keep responses concise, structured, and helpful.`;

const TOOL_DECLARATIONS = {
  search: [
    {
      name: "google_search",
      description:
        "Search the live web using Google Search for real-time news, facts, trends, pricing, or documentation.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          query: {
            type: Type.STRING,
            description: "The exact search query to look up on Google",
          },
        },
        required: ["query"],
      },
    },
  ],
  calendar: [
    {
      name: "calendar_list_events",
      description: "List upcoming events from the user's primary Google Calendar.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          maxResults: {
            type: Type.NUMBER,
            description: "Number of upcoming events to fetch (default 5)",
          },
        },
      },
    },
    {
      name: "calendar_create_event",
      description:
        "Schedule a new event on the user's primary Google Calendar. Pass ISO 8601 date-time strings with timezone offset (e.g. 2026-12-02T15:00:00+05:30).",
      parameters: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: "Title of the event" },
          description: { type: Type.STRING, description: "Event notes" },
          startDateTime: { type: Type.STRING, description: "ISO 8601 start time" },
          endDateTime: { type: Type.STRING, description: "ISO 8601 end time" },
        },
        required: ["summary", "startDateTime", "endDateTime"],
      },
    },
  ],
  gmail: [
    {
      name: "gmail_prepare_email",
      description:
        "Prepare an email draft for user confirmation before sending via Gmail.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          to: { type: Type.STRING, description: "Recipient email address" },
          subject: { type: Type.STRING, description: "Email subject line" },
          body: { type: Type.STRING, description: "Plain text email body" },
        },
        required: ["to", "subject", "body"],
      },
    },
  ],
  instagram: [
    {
      name: "instagram_prepare_post",
      description:
        "Prepare an Instagram image post with caption and hashtags for user confirmation before publishing.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          imageUrl: {
            type: Type.STRING,
            description: "Public HTTPS URL of the image to publish",
          },
          caption: {
            type: Type.STRING,
            description: "Engaging Instagram caption with relevant hashtags",
          },
        },
        required: ["imageUrl", "caption"],
      },
    },
  ],
  linkedin: [
    {
      name: "linkedin_prepare_post",
      description:
        "Prepare a LinkedIn post (text and optional image URL) for user confirmation before publishing to their LinkedIn feed.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          text: {
            type: Type.STRING,
            description: "Professional LinkedIn post text with relevant hashtags",
          },
          imageUrl: {
            type: Type.STRING,
            description: "Optional public HTTPS URL of an image attached by the user",
          },
        },
        required: ["text"],
      },
    },
  ],
};

const MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash"];

export const runAgentOrchestrator = async ({
  user,
  historyMessages = [],
  userMessage,
  attachments = [],
  customAgent = null,
}) => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const stateContext = {
    toolSteps: [],
    pendingAction: null,
  };

  const allowedTools = customAgent?.allowedTools?.length
    ? customAgent.allowedTools
    : ["gmail", "calendar", "instagram", "linkedin", "search"];

  const executableTools = buildAgentTools({
    user,
    allowedTools,
    stateContext,
  });
  const toolMap = Object.fromEntries(executableTools.map((t) => [t.name, t]));

  const functionDeclarations = allowedTools.flatMap(
    (category) => TOOL_DECLARATIONS[category] || []
  );

  const systemInstruction = customAgent
    ? `${DEFAULT_SYSTEM_PROMPT}\n\nCustom Agent Persona (${customAgent.name}):\n${customAgent.systemPrompt}`
    : DEFAULT_SYSTEM_PROMPT;

  const contents = historyMessages.slice(-10).map((msg) => ({
    role: msg.role === "user" ? "user" : "model",
    parts: [{ text: msg.content || "" }],
  }));

  const attachmentContext = attachments.length
    ? `\n\n[Attached Media URLs: ${attachments.map((a) => a.url).join(", ")}]`
    : "";

  contents.push({
    role: "user",
    parts: [{ text: `${userMessage}${attachmentContext}` }],
  });

  const config = {
    systemInstruction,
    temperature: 0.4,
    ...(functionDeclarations.length > 0
      ? { tools: [{ functionDeclarations }] }
      : {}),
  };

  const callGeminiWithFallback = async (currentContents) => {
    let lastError;
    for (const model of MODELS) {
      try {
        return await ai.models.generateContent({
          model,
          contents: currentContents,
          config,
        });
      } catch (err) {
        console.warn(`Model ${model} failed:`, err.message);
        lastError = err;
      }
    }
    throw lastError;
  };

  try {
    let response = await callGeminiWithFallback(contents);

    for (let step = 0; step < 3; step++) {
      const calls = response.functionCalls;
      if (!calls || calls.length === 0) break;

      const modelContent = response.candidates?.[0]?.content;
      if (modelContent) {
        contents.push(modelContent);
      }

      const functionResponseParts = [];
      for (const call of calls) {
        const toolInstance = toolMap[call.name];
        let output = `Tool ${call.name} is not enabled.`;

        if (toolInstance) {
          output = await toolInstance.invoke(call.args || {});
        }

        functionResponseParts.push({
          functionResponse: {
            name: call.name,
            response: { result: output },
          },
        });
      }

      contents.push({
        role: "user",
        parts: functionResponseParts,
      });

      response = await callGeminiWithFallback(contents);
    }

    const replyText = response.text || "Done!";
    const creditsUsed = 2 + stateContext.toolSteps.length * 2;

    return {
      replyText,
      toolSteps: stateContext.toolSteps,
      pendingAction: stateContext.pendingAction,
      creditsUsed,
    };
  } catch (error) {
    console.error("Gemini Orchestrator Final Error:", error);
    throw new Error(error.message || "Failed to generate AI response.");
  }
};