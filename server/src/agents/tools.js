import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { google } from "googleapis";
import { GoogleGenAI } from "@google/genai";
import axios from "axios";

const parseScheduledDate = (scheduledAt) => {
  if (!scheduledAt) return null;
  const parsed = new Date(scheduledAt);
  if (isNaN(parsed.getTime())) return null;
  return parsed;
};

const getGoogleAuthClient = async (user) => {
  const g = user.integrations?.google;
  if (!g?.connected || !g?.accessToken) {
    throw new Error(
      "Google account is not connected. Ask the user to connect Google (Gmail & Calendar) in Connected Apps."
    );
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || "http://localhost:5000/api/oauth/google/callback"
  );

  oauth2Client.setCredentials({
    access_token: g.accessToken,
    refresh_token: g.refreshToken,
    expiry_date: g.expiryDate,
  });

  oauth2Client.on("tokens", async (tokens) => {
    if (tokens.access_token) {
      user.integrations.google.accessToken = tokens.access_token;
    }
    if (tokens.refresh_token) {
      user.integrations.google.refreshToken = tokens.refresh_token;
    }
    if (tokens.expiry_date) {
      user.integrations.google.expiryDate = tokens.expiry_date;
    }
    user.markModified("integrations");
    await user.save();
  });

  return oauth2Client;
};

const fetchLiveWebResults = async (query) => {
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { apiVersion: "v1beta" },
  });

  const searchModels = ["gemini-2.5-flash", "gemini-3.5-flash-lite"];
  let lastSearchErr;

  for (const model of searchModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: `Search the live web and provide accurate, factual, up-to-date results with sources for: ${query}`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      if (response?.text) {
        const chunks =
          response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources = chunks
          .map((c) => c.web?.uri)
          .filter(Boolean)
          .slice(0, 4);

        return sources.length
          ? `${response.text}\n\nSources:\n${sources.map((s) => `- ${s}`).join("\n")}`
          : response.text;
      }
    } catch (err) {
      console.warn(`Gemini v1beta GoogleSearch (${model}) failed:`, err.message);
      lastSearchErr = err;
    }
  }

  try {
    const { data: liteHtml } = await axios.post(
      "https://lite.duckduckgo.com/lite/",
      new URLSearchParams({ q: query }).toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        },
        timeout: 8000,
      }
    );

    const snippets = [];
    const snippetRegex = /<td class='result-snippet'>([\s\S]*?)<\/td>/gi;
    let m;
    while ((m = snippetRegex.exec(liteHtml)) !== null && snippets.length < 5) {
      const clean = m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      if (clean) snippets.push(`${snippets.length + 1}. ${clean}`);
    }

    if (snippets.length > 0) {
      return `Live Web Results for "${query}":\n\n${snippets.join("\n\n")}`;
    }
  } catch (ddgErr) {
    console.warn("DuckDuckGo Lite fallback failed:", ddgErr.message);
  }

  throw lastSearchErr || new Error("No live web results returned.");
};

export const buildAgentTools = ({ user, allowedTools = [], stateContext }) => {
  const tools = [];

  // 1. Live Web Search Tool
  if (allowedTools.includes("search")) {
    tools.push(
      new DynamicStructuredTool({
        name: "google_search",
        description:
          "Search the live web using Google Search for real-time news, facts, trends, pricing, or documentation.",
        schema: z.object({
          query: z.string().describe("The exact search query to look up on Google"),
        }),
        func: async ({ query }) => {
          try {
            const output = await fetchLiveWebResults(query);

            stateContext.toolSteps.push({
              toolName: "google_search",
              tool: "google_search",
              summary: `Searched web for "${query}"`,
              status: "completed",
            });

            return output;
          } catch (error) {
            console.error("Web Search Tool Error:", error.message);
            return `Web search failed: ${error.message}`;
          }
        },
      })
    );
  }

  // 2. Google Calendar Tools
  if (allowedTools.includes("calendar")) {
    tools.push(
      new DynamicStructuredTool({
        name: "calendar_list_events",
        description: "List upcoming events from the user's primary Google Calendar.",
        schema: z.object({
          maxResults: z.number().optional().default(5),
        }),
        func: async ({ maxResults = 5 }) => {
          try {
            const auth = await getGoogleAuthClient(user);
            const calendar = google.calendar({ version: "v3", auth });

            const response = await calendar.events.list({
              calendarId: "primary",
              timeMin: new Date().toISOString(),
              maxResults,
              singleEvents: true,
              orderBy: "startTime",
            });

            const items = response.data.items || [];
            stateContext.toolSteps.push({
              toolName: "calendar_list_events",
              tool: "calendar_list_events",
              summary: `Fetched ${items.length} upcoming calendar events`,
              status: "completed",
            });

            if (items.length === 0) {
              return "No upcoming events found on your Google Calendar.";
            }

            return items
              .map(
                (e, idx) =>
                  `${idx + 1}. ${e.summary || "Untitled"} — ${
                    e.start?.dateTime || e.start?.date
                  }`
              )
              .join("\n");
          } catch (error) {
            return `Calendar list error: ${error.message}`;
          }
        },
      })
    );

    tools.push(
      new DynamicStructuredTool({
        name: "calendar_create_event",
        description:
          "Schedule a new event on the user's primary Google Calendar. Pass ISO 8601 date-time strings with timezone offset (e.g. 2026-12-02T15:00:00+05:30).",
        schema: z.object({
          summary: z.string().describe("Title of the event"),
          description: z.string().optional().default(""),
          startDateTime: z.string().describe("ISO 8601 start time"),
          endDateTime: z.string().describe("ISO 8601 end time"),
        }),
        func: async ({ summary, description, startDateTime, endDateTime }) => {
          try {
            const auth = await getGoogleAuthClient(user);
            const calendar = google.calendar({ version: "v3", auth });

            const created = await calendar.events.insert({
              calendarId: "primary",
              requestBody: {
                summary,
                description,
                start: { dateTime: startDateTime },
                end: { dateTime: endDateTime },
              },
            });

            stateContext.toolSteps.push({
              toolName: "calendar_create_event",
              tool: "calendar_create_event",
              summary: `Scheduled "${summary}"`,
              status: "completed",
            });

            return `Event "${created.data.summary}" created successfully for ${startDateTime}.`;
          } catch (error) {
            return `Calendar create error: ${error.message}`;
          }
        },
      })
    );
  }

  // 3. Gmail Draft Approval Tool (Human-in-the-Loop + Optional Schedule)
  if (allowedTools.includes("gmail")) {
    tools.push(
      new DynamicStructuredTool({
        name: "gmail_prepare_email",
        description:
          "Prepare an email draft for user confirmation before sending or scheduling via Gmail.",
        schema: z.object({
          to: z.string().describe("Recipient email address"),
          subject: z.string().describe("Email subject line"),
          body: z.string().describe("Plain text email body"),
          scheduledAt: z
            .string()
            .optional()
            .default("")
            .describe("Optional ISO 8601 timestamp with +05:30 offset if scheduling for later"),
        }),
        func: async ({ to, subject, body, scheduledAt = "" }) => {
          if (!user.integrations?.google?.connected) {
            return "Cannot prepare email: Google (Gmail) is not connected in Connected Apps.";
          }

          const scheduleDate = parseScheduledDate(scheduledAt);

          stateContext.pendingAction = {
            tool: "gmail_send",
            status: "pending",
            scheduledAt: scheduleDate,
            payload: { to, subject, body },
          };

          stateContext.toolSteps.push({
            toolName: "gmail_prepare_email",
            tool: "gmail_prepare_email",
            summary: scheduleDate
              ? `Scheduled Gmail draft to ${to} (${scheduleDate.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })})`
              : `Prepared Gmail draft to ${to}`,
            status: "awaiting_approval",
          });

          return scheduleDate
            ? `Email draft to ${to} is staged to be scheduled for ${scheduledAt} and awaiting user confirmation.`
            : `Email draft to ${to} with subject "${subject}" is ready for user confirmation.`;
        },
      })
    );
  }

  // 4. Instagram Post Approval Tool (Human-in-the-Loop + Optional Schedule)
  if (allowedTools.includes("instagram")) {
    tools.push(
      new DynamicStructuredTool({
        name: "instagram_prepare_post",
        description:
          "Prepare an Instagram image post with caption and hashtags for user confirmation before publishing or scheduling.",
        schema: z.object({
          imageUrl: z.string().describe("Public HTTPS URL of the image to publish"),
          caption: z.string().describe("Engaging Instagram caption with relevant hashtags"),
          scheduledAt: z
            .string()
            .optional()
            .default("")
            .describe("Optional ISO 8601 timestamp with +05:30 offset if scheduling for later"),
        }),
        func: async ({ imageUrl, caption, scheduledAt = "" }) => {
          if (!user.integrations?.instagram?.connected) {
            return "Cannot prepare Instagram post: Instagram Business account is not connected in Connected Apps.";
          }

          const scheduleDate = parseScheduledDate(scheduledAt);

          stateContext.pendingAction = {
            tool: "instagram_publish",
            status: "pending",
            scheduledAt: scheduleDate,
            payload: { imageUrl, caption },
          };

          stateContext.toolSteps.push({
            toolName: "instagram_prepare_post",
            tool: "instagram_prepare_post",
            summary: scheduleDate
              ? `Scheduled Instagram post (${scheduleDate.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })})`
              : "Prepared Instagram post preview",
            status: "awaiting_approval",
          });

          return scheduleDate
            ? `Instagram post with image ${imageUrl} is staged to be scheduled for ${scheduledAt} and awaiting user confirmation.`
            : `Instagram post with image ${imageUrl} is staged and awaiting user confirmation.`;
        },
      })
    );
  }

  // 5. LinkedIn Post Approval Tool (Human-in-the-Loop + Optional Schedule)
  if (allowedTools.includes("linkedin")) {
    tools.push(
      new DynamicStructuredTool({
        name: "linkedin_prepare_post",
        description:
          "Prepare a LinkedIn post (text and optional image URL) for user confirmation before publishing or scheduling.",
        schema: z.object({
          text: z.string().describe("Professional LinkedIn post text with relevant hashtags"),
          imageUrl: z
            .string()
            .optional()
            .default("")
            .describe("Optional public HTTPS URL of an attached image"),
          scheduledAt: z
            .string()
            .optional()
            .default("")
            .describe("Optional ISO 8601 timestamp with +05:30 offset if scheduling for later"),
        }),
        func: async ({ text, imageUrl = "", scheduledAt = "" }) => {
          if (!user.integrations?.linkedin?.connected) {
            return "Cannot prepare LinkedIn post: LinkedIn account is not connected in Connected Apps.";
          }

          const scheduleDate = parseScheduledDate(scheduledAt);

          stateContext.pendingAction = {
            tool: "linkedin_publish",
            status: "pending",
            scheduledAt: scheduleDate,
            payload: { text, imageUrl },
          };

          stateContext.toolSteps.push({
            toolName: "linkedin_prepare_post",
            tool: "linkedin_prepare_post",
            summary: scheduleDate
              ? `Scheduled LinkedIn post (${scheduleDate.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })})`
              : "Prepared LinkedIn post preview",
            status: "awaiting_approval",
          });

          return scheduleDate
            ? `LinkedIn post draft is staged to be scheduled for ${scheduledAt} and awaiting user confirmation.`
            : "LinkedIn post draft is staged and awaiting user confirmation.";
        },
      })
    );
  }

  return tools;
};