import { DetectLabelsCommand, RekognitionClient } from "@aws-sdk/client-rekognition";
import { NextResponse } from "next/server";

import { dataUrlToBytes, getAwsRegion } from "@/lib/aws";

export const runtime = "nodejs";

function createRekognitionClient() {
  return new RekognitionClient({
    region: getAwsRegion()
  });
}

export async function POST(request: Request) {
  try {
    const { image } = (await request.json()) as { image?: string };

    if (!image) {
      return NextResponse.json(
        { error: "Missing image payload." },
        { status: 400 }
      );
    }

    const command = new DetectLabelsCommand({
      Image: {
        Bytes: dataUrlToBytes(image)
      },
      MaxLabels: 8,
      MinConfidence: 70
    });

    const response = await createRekognitionClient().send(command);

    return NextResponse.json({
      labels:
        response.Labels?.map((label) => ({
          name: label.Name || "Unknown",
          confidence: label.Confidence || 0
        })) || []
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unexpected Rekognition error."
      },
      { status: 500 }
    );
  }
}
