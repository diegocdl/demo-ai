"use client";

import { FormEvent, useState } from "react";

import { fileToDataUrl, validateClientImageFile } from "@/lib/files";
import { type PhotoCoachResult } from "@/lib/photo-coach-schema";

export function AiPhotoCoachDemo() {
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState<PhotoCoachResult | null>(null);
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    console.log("Submitting photo for analysis.");
    const formData = new FormData(event.currentTarget);
    const file = formData.get("image");

    if (!(file instanceof File) || file.size === 0) {
      setError("Choose an image first.");
      return;
    }

    try {
      validateClientImageFile(file);
    } catch (validationError) {
      setError(
        validationError instanceof Error
          ? validationError.message
          : "Unexpected error."
      );
      return;
    }

    setError("");
    setIsPending(true);

    try {
      const dataUrl = await fileToDataUrl(file);
      const response = await fetch("/api/ai/photo-coach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          image: dataUrl
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Photo analysis failed.");
      }

      setPreview(dataUrl);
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
          <span>Upload a JPG, PNG, or WebP photo</span>
          <input
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            name="image"
            type="file"
          />
        </label>
        <button disabled={isPending} type="submit">
          {isPending ? "Reviewing composition, lighting, and focus..." : "Analyze photo"}
        </button>
      </form>

      {error ? <p className="error-text">{error}</p> : null}

      {preview ? (
        <div className="preview-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="Selected preview" className="preview-image" src={preview} />
        </div>
      ) : null}

      {result ? (
        <div className="result-card photo-result-card">
          <div className="photo-score-hero">
            <div className="photo-score-badge">
              <span>Overall score</span>
              <strong>{result.overallScore}</strong>
            </div>
            <p>{result.summary}</p>
          </div>

          <div className="score-grid photo-score-grid">
            {Object.entries(result.categoryScores).map(([label, value]) => (
              <div className="score-card" key={label}>
                <span>{formatLabel(label)}</span>
                <strong>{value}/10</strong>
              </div>
            ))}
          </div>

          <div className="photo-columns">
            <div className="insight-card success-card">
              <span className="metric-label">What works</span>
              <div className="text-stack">
                {result.strengths.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
            </div>

            <div className="insight-card warning-card">
              <span className="metric-label">What hurts the shot</span>
              <div className="text-stack">
                {result.issues.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
            </div>
          </div>

          <div className="insight-card commentary-card">
            <span className="metric-label">Photographer&apos;s note</span>
            <p>{result.commentary}</p>
          </div>

          <div className="insight-card">
            <span className="metric-label">Try this next time</span>
            <div className="tag-grid">
              {result.nextShotSuggestions.map((item) => (
                <div className="tag-pill" key={item}>
                  <strong>{item}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="metric-row">
            <div>
              <span className="metric-label">Caption idea</span>
              <strong>{result.captionIdea}</strong>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function formatLabel(value: string) {
  return value.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}
