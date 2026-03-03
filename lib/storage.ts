import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client
} from "@aws-sdk/client-s3";

import { getAwsRegion } from "@/lib/aws";
import {
  getImageExtension,
  type SupportedImageMimeType
} from "@/lib/files";
import { type PhotoCoachResult } from "@/lib/photo-coach-schema";

function getBucketName() {
  const bucketName = process.env.S3_BUCKET_NAME;

  if (!bucketName) {
    throw new Error("Missing AWS storage configuration.");
  }

  return bucketName;
}

function createS3Client() {
  return new S3Client({
    region: getAwsRegion()
  });
}

export async function persistPhotoCoachAnalysis(input: {
  analysisId: string;
  imageBytes: Buffer;
  imageMimeType: SupportedImageMimeType;
  critique: PhotoCoachResult;
  model: string;
}) {
  const bucket = getBucketName();
  const s3 = createS3Client();
  const imageKey = `analyses/${input.analysisId}/original.${getImageExtension(
    input.imageMimeType
  )}`;
  const resultKey = `analyses/${input.analysisId}/result.json`;
  const createdAt = new Date().toISOString();

  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: imageKey,
        Body: input.imageBytes,
        ContentType: input.imageMimeType
      })
    );

    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: resultKey,
        Body: JSON.stringify(
          {
            analysisId: input.analysisId,
            createdAt,
            image: {
              bucket,
              key: imageKey,
              mimeType: input.imageMimeType,
              sizeBytes: input.imageBytes.length
            },
            critique: input.critique,
            provider: {
              platform: "azure-ai-foundry",
              modelFamily: "openai",
              model: input.model
            }
          },
          null,
          2
        ),
        ContentType: "application/json"
      })
    );

    return {
      bucket,
      imageKey,
      resultKey
    };
  } catch (error) {
    await deleteAnalysisObjects([imageKey, resultKey]);
    throw error;
  }
}

export async function deleteAnalysisObjects(keys: string[]) {
  const bucket = getBucketName();
  const s3 = createS3Client();

  await Promise.allSettled(
    keys.map((key) =>
      s3.send(
        new DeleteObjectCommand({
          Bucket: bucket,
          Key: key
        })
      )
    )
  );
}
