"use client";

import { FormEvent, useState } from "react";

type TextractResponse = {
  extractedText: string;
  lineCount: number;
  firstLines: string[];
};

export function TextractDemo() {
  const [result, setResult] = useState<TextractResponse | null>(null);
  const [error, setError] = useState<string>("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const file = formData.get("document");

    if (!(file instanceof File) || file.size === 0) {
      setError("Choose a PNG, JPG, or PDF document first.");
      return;
    }

    setError("");
    setIsPending(true);

    try {
      const dataUrl = await fileToDataUrl(file);
      const response = await fetch("/api/textract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          document: dataUrl
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Textract request failed.");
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
          <span>Upload a document</span>
          <input accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf" name="document" type="file" />
        </label>
        <button disabled={isPending} type="submit">
          {isPending ? "Reading..." : "Extract text"}
        </button>
      </form>

      {error ? <p className="error-text">{error}</p> : null}

      {result ? (
        <div className="result-card">
          <div className="metric-row">
            <div>
              <span className="metric-label">Detected lines</span>
              <strong>{result.lineCount}</strong>
            </div>
          </div>
          <div className="text-stack">
            {result.firstLines.map((line, index) => (
              <p key={`${line}-${index}`}>{line}</p>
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
