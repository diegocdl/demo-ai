import { DetectDocumentTextCommand, TextractClient } from "@aws-sdk/client-textract";
import { NextResponse } from "next/server";

import { dataUrlToBytes, getAwsRegion } from "@/lib/aws";

export const runtime = "nodejs";

function createTextractClient() {
  return new TextractClient({
    region: getAwsRegion()
  });
}

export async function POST(request: Request) {
  try {
    const { document } = (await request.json()) as { document?: string };

    if (!document) {
      return NextResponse.json(
        { error: "Missing document payload." },
        { status: 400 }
      );
    }

    const command = new DetectDocumentTextCommand({
      Document: {
        Bytes: dataUrlToBytes(document)
      }
    });

    const response = await createTextractClient().send(command);
    const lines =
      response.Blocks?.filter((block) => block.BlockType === "LINE")
        .map((block) => block.Text || "")
        .filter(Boolean) || [];

    return NextResponse.json({
      extractedText: lines.join("\n"),
      lineCount: lines.length,
      firstLines: lines.slice(0, 12)
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected Textract error."
      },
      { status: 500 }
    );
  }
}
