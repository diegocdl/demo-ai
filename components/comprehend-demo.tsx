"use client";

import { FormEvent, useState } from "react";

type ComprehendResponse = {
  sentiment: string;
  sentimentScores: Record<string, number>;
  keyPhrases: string[];
};

const starterText =
  "Paste a support ticket, product review, or email and let Amazon Comprehend extract the tone and the main phrases.";

export function ComprehendDemo() {
  const [result, setResult] = useState<ComprehendResponse | null>(null);
  const [error, setError] = useState<string>("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const text = String(formData.get("text") || "").trim();

    if (!text) {
      setError("Enter text to analyze.");
      return;
    }

    setError("");
    setIsPending(true);

    try {
      const response = await fetch("/api/comprehend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ text })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Comprehend request failed.");
      }

      setResult(payload);
    } catch (submitError) {
      setResult(null);
      setError(
        submitError instanceof Error ? submitError.message : "Unexpected error."
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="demo-panel">
      <form className="demo-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Text to analyze</span>
          <textarea defaultValue={starterText} name="text" rows={7} />
        </label>
        <button disabled={isPending} type="submit">
          {isPending ? "Analyzing..." : "Analyze text"}
        </button>
      </form>

      {error ? <p className="error-text">{error}</p> : null}

      {result ? (
        <div className="result-card">
          <div className="metric-row">
            <div>
              <span className="metric-label">Sentiment</span>
              <strong>{result.sentiment}</strong>
            </div>
          </div>
          <div className="score-grid">
            {Object.entries(result.sentimentScores).map(([label, value]) => (
              <div className="score-card" key={label}>
                <span>{label}</span>
                <strong>{(value * 100).toFixed(1)}%</strong>
              </div>
            ))}
          </div>
          <div className="tag-grid">
            {result.keyPhrases.map((phrase) => (
              <div className="tag-pill" key={phrase}>
                <strong>{phrase}</strong>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
