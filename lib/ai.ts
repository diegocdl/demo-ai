import { generateText, Output } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

import { photoCoachSchema, type PhotoCoachResult } from "@/lib/photo-coach-schema";

function getAzureConfig() {
  const baseURL = process.env.AZURE_OPENAI_BASE_URL;
  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  const model = process.env.AZURE_OPENAI_MODEL;
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION;

  if (!baseURL || !apiKey || !model) {
    throw new Error("Missing Azure AI configuration.");
  }

  return {
    baseURL: baseURL.replace(/\/$/, ""),
    apiKey,
    model,
    apiVersion
  };
}

function createAzureOpenAI() {
  const config = getAzureConfig();

  return createOpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseURL,
    headers: config.apiVersion
      ? {
          "api-version": config.apiVersion
        }
      : undefined
  });
}

export async function analyzePhotoWithModel(input: {
  imageMimeType: string;
  imageBase64: string;
}): Promise<PhotoCoachResult> {
  const config = getAzureConfig();
  const azure = createAzureOpenAI();
  const result = await generateText({
    model: azure.responses(config.model),
    temperature: 0.2,
    system: [
      "You are a practical photography coach reviewing a single uploaded photo.",
      "Judge only visible qualities in the image.",
      "Do not identify people, guess personal attributes, or infer sensitive traits.",
      "Do not invent camera settings, EXIF data, lenses, or shooting conditions you cannot see.",
      "Be concise, specific, and useful.",
      "Return a structured review with integer scores only."
    ].join(" "),
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: [
              "Review this photo like a strong photography coach.",
              "Score composition, lighting, focusAndClarity, and storytelling.",
              "Keep strengths and issues concrete.",
              "Give exactly three nextShotSuggestions.",
              "Make commentary sound like a concise human critique."
            ].join(" ")
          },
          {
            type: "image",
            image: `data:${input.imageMimeType};base64,${input.imageBase64}`
          }
        ]
      }
    ],
    output: Output.object({
      schema: photoCoachSchema
    })
  });

  return result.output;
}

export function getAzureModelName() {
  return getAzureConfig().model;
}
