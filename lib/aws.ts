export function getAwsRegion() {
  const awsRegion = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION;

  if (!awsRegion) {
    throw new Error("Set AWS_REGION or AWS_DEFAULT_REGION before using the demo.");
  }

  return awsRegion;
}

export function dataUrlToBytes(dataUrl: string) {
  const [, base64Payload] = dataUrl.split(",");

  if (!base64Payload) {
    throw new Error("Invalid file payload.");
  }

  return Buffer.from(base64Payload, "base64");
}

export function truncateText(text: string, maxLength = 4500) {
  if (text.length <= maxLength) {
    return text;
  }

  return text.slice(0, maxLength);
}
