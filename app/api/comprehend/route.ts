import {
  ComprehendClient,
  DetectKeyPhrasesCommand,
  DetectSentimentCommand
} from "@aws-sdk/client-comprehend";
import { NextResponse } from "next/server";

import { getAwsRegion, truncateText } from "@/lib/aws";

export const runtime = "nodejs";

function createComprehendClient() {
  return new ComprehendClient({
    region: getAwsRegion()
  });
}

export async function POST(request: Request) {
  try {
    const { text } = (await request.json()) as { text?: string };

    if (!text?.trim()) {
      return NextResponse.json(
        { error: "Missing text payload." },
        { status: 400 }
      );
    }

    const inputText = truncateText(text.trim());
    const comprehendClient = createComprehendClient();

    const [sentimentResponse, phrasesResponse] = await Promise.all([
      comprehendClient.send(
        new DetectSentimentCommand({
          LanguageCode: "en",
          Text: inputText
        })
      ),
      comprehendClient.send(
        new DetectKeyPhrasesCommand({
          LanguageCode: "en",
          Text: inputText
        })
      )
    ]);

    return NextResponse.json({
      sentiment: sentimentResponse.Sentiment || "UNKNOWN",
      sentimentScores: {
        Positive: sentimentResponse.SentimentScore?.Positive || 0,
        Neutral: sentimentResponse.SentimentScore?.Neutral || 0,
        Negative: sentimentResponse.SentimentScore?.Negative || 0,
        Mixed: sentimentResponse.SentimentScore?.Mixed || 0
      },
      keyPhrases:
        phrasesResponse.KeyPhrases?.map((phrase) => phrase.Text || "")
          .filter(Boolean)
          .slice(0, 8) || []
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unexpected Comprehend error."
      },
      { status: 500 }
    );
  }
}
