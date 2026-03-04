import { AiPhotoCoachDemo } from "@/components/ai-photo-coach-demo";
import { ComprehendDemo } from "@/components/comprehend-demo";
import { RekognitionDemo } from "@/components/rekognition-demo";
import { ServiceShell } from "@/components/service-shell";
import { TextractDemo } from "@/components/textract-demo";

const services = [
  {
    name: "Amazon Rekognition",
    detail: "Image understanding for labels, objects, faces, and moderation."
  },
  {
    name: "Amazon Textract",
    detail: "OCR and document parsing for scanned forms, receipts, and PDFs."
  },
  {
    name: "Amazon Comprehend",
    detail: "Text insights for sentiment, phrases, language, and entity extraction."
  },
  {
    name: "AI Photo Coach",
    detail: "Azure Foundry OpenAI vision analysis with private AWS S3 storage."
  }
];

export default function Home() {
  console.log("Rendering homepage.");
  return (
    <main className="page-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Next.js + managed AI + multimodal APIs</p>
          <h1>Demo real cloud AI workflows from a single Next app.</h1>
          <p className="hero-text">
            This starter keeps credentials on the server, gives each service a
            focused input flow, and now includes a multimodal photo critique
            experience backed by Azure Foundry plus private AWS object storage.
          </p>
        </div>

        <div className="hero-card">
          <span className="hero-card-title">Included flows</span>
          <div className="hero-service-list">
            {services.map((service) => (
              <div className="hero-service-item" key={service.name}>
                <strong>{service.name}</strong>
                <p>{service.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="services-grid">
        <ServiceShell
          eyebrow="Vision"
          title="Rekognition label detection"
          description="Upload an image and return the strongest labels with confidence scores. This is a simple place to expand later into celebrity detection, face attributes, or unsafe content checks."
        >
          <RekognitionDemo />
        </ServiceShell>

        <ServiceShell
          eyebrow="Documents"
          title="Textract document text extraction"
          description="Upload a scanned invoice, receipt, or PDF and inspect the extracted line data. For larger production files, move the payload to S3 and use asynchronous Textract jobs."
        >
          <TextractDemo />
        </ServiceShell>

        <ServiceShell
          eyebrow="Language"
          title="Comprehend sentiment and key phrases"
          description="Paste customer feedback or a support note to see sentiment scores and key phrases. This gives you a good text-first demo without needing files or storage."
        >
          <ComprehendDemo />
        </ServiceShell>

        <ServiceShell
          eyebrow="Multimodal"
          title="AI photo coaching"
          description="Upload a photo and get a structured critique of composition, lighting, focus, and storytelling. The analysis runs through Azure Foundry-hosted OpenAI models and stores the original image plus result JSON in a private S3 bucket."
        >
          <AiPhotoCoachDemo />
        </ServiceShell>
      </section>
    </main>
  );
}
