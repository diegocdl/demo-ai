"use client";

import { FormEvent, useState } from "react";

type RekognitionResponse = {
  labels: Array<{ name: string; confidence: number }>;
};

export function RekognitionDemo() {
  const [preview, setPreview] = useState<string>("");
  const [result, setResult] = useState<RekognitionResponse | null>(null);
  const [error, setError] = useState<string>("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const file = formData.get("image");

    if (!(file instanceof File) || file.size === 0) {
      setError("Choose an image first.");
      return;
    }

    setError("");
    setIsPending(true);

    try {
      const dataUrl = await fileToDataUrl(file);
      const response = await fetch("/api/rekognition", {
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
        throw new Error(payload.error || "Rekognition request failed.");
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
          <span>Upload an image</span>
          <input accept="image/*" name="image" type="file" />
        </label>
        <button disabled={isPending} type="submit">
          {isPending ? "Analyzing..." : "Detect labels"}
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
        <div className="result-card">
          <div className="tag-grid">
            {result.labels.map((label) => (
              <div className="tag-pill" key={label.name}>
                <strong>{label.name}</strong>
                <span>{label.confidence.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Unable to read the selected file."));
    reader.readAsDataURL(file);
  });
}
