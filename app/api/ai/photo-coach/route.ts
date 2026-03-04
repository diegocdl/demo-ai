import { NextResponse } from "next/server";

import { analyzePhotoWithModel, getAzureModelName } from "@/lib/ai";
import { parseImageDataUrl } from "@/lib/files";
import { persistPhotoCoachAnalysis } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  console.log("Received photo for analysis.");
  try {
    const { image } = (await request.json()) as { image?: string };

    if (!image) {
      return NextResponse.json(
        { error: "Choose an image first." },
        { status: 400 }
      );
    }

    const parsedImage = parseImageDataUrl(image);
    const critique = await analyzePhotoWithModel({
      imageMimeType: parsedImage.mimeType,
      imageBase64: parsedImage.base64
    });

    await persistPhotoCoachAnalysis({
      analysisId: crypto.randomUUID(),
      imageBytes: parsedImage.bytes,
      imageMimeType: parsedImage.mimeType,
      critique,
      model: getAzureModelName()
    });

    return NextResponse.json(critique);
  } catch (error) {
    console.error("Error analyzing photo:", error);
    const message =
      error instanceof Error ? error.message : "Photo analysis failed. Please try again.";
    const status =
      message === "Choose an image first." || message === "Invalid file payload."
        ? 400
        : message === "Use a JPG, PNG, or WebP image."
          ? 400
          : message === "That file is too large for this demo."
            ? 413
            : 500;

    return NextResponse.json(
      {
        error:
          status === 500
            ? message === "Missing Azure AI configuration." ||
              message === "Missing AWS storage configuration."
              ? message
              : "Photo analysis failed. Please try again."
            : message
      },
      { status }
    );
  }
}
