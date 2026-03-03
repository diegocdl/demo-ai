# AWS AI Services Demo

A small Next.js starter for demonstrating AWS managed AI services with clean server-side integrations.

## Included demos

- `Amazon Rekognition`: upload an image and detect labels
- `Amazon Textract`: upload a document and extract line text
- `Amazon Comprehend`: paste text and analyze sentiment plus key phrases

## Tech choices

- Next.js App Router
- React 19
- AWS SDK v3 clients
- Route Handlers for server-side AWS calls

## Getting started

1. Switch to Node 20 with `nvm`:

```bash
nvm install 20
nvm use 20
```

This repo includes an `.nvmrc`, so you can also run:

```bash
nvm use
```

2. Install dependencies:

```bash
npm install
```

3. Create `.env.local` from `.env.example` and set AWS credentials using your preferred method:

```bash
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key
```

You can also rely on the shared AWS profile chain if your local machine is already configured with `aws configure`.

4. Start the dev server:

```bash
npm run dev
```

5. Open `http://localhost:3000`

## Create an IAM user with the AWS CLI

These commands are for the AWS account administrator creating a dedicated IAM user for this demo. Run them from an existing AWS CLI profile that already has permission to manage IAM users and policies.

1. Export the values you want to use:

```bash
export AWS_PROFILE=your-admin-profile
export AWS_REGION=us-east-1
export DEMO_USER=demo-aws-ai-local
```

2. Create the IAM user:

```bash
aws iam create-user \
  --user-name "$DEMO_USER"
```

3. Create a policy file with the minimum permissions required by this app:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AwsAiDemo",
      "Effect": "Allow",
      "Action": [
        "rekognition:DetectLabels",
        "textract:DetectDocumentText",
        "comprehend:DetectSentiment",
        "comprehend:DetectKeyPhrases"
      ],
      "Resource": "*"
    }
  ]
}
```

Save that JSON as `aws-ai-demo-policy.json`, then attach it to the user as an inline policy:

```bash
aws iam put-user-policy \
  --user-name "$DEMO_USER" \
  --policy-name AwsAiDemoPolicy \
  --policy-document file://aws-ai-demo-policy.json
```

4. Create an access key for the user:

```bash
aws iam create-access-key \
  --user-name "$DEMO_USER"
```

The command returns an `AccessKeyId` and `SecretAccessKey`. Save the secret immediately. AWS only returns it once.

5. Configure a local AWS CLI profile for this project:

```bash
aws configure set aws_access_key_id YOUR_ACCESS_KEY_ID --profile demo-aws-ai
aws configure set aws_secret_access_key YOUR_SECRET_ACCESS_KEY --profile demo-aws-ai
aws configure set region us-east-1 --profile demo-aws-ai
```

6. Run the app with that profile:

```bash
AWS_PROFILE=demo-aws-ai npm run dev
```

If you prefer `.env.local` instead of `AWS_PROFILE`, you can set `AWS_REGION`, `AWS_ACCESS_KEY_ID`, and `AWS_SECRET_ACCESS_KEY` there instead.

## Notes

- This starter sends uploaded files from the browser to a Next.js route handler, then to AWS. That is fine for a demo but not for large files.
- For production Textract flows, use S3 and asynchronous jobs such as `StartDocumentTextDetection`.
- If you want to add more services next, good candidates are `Bedrock`, `Translate`, `Polly`, or `Transcribe`.
- The AWS identity you use needs permissions for `rekognition:DetectLabels`, `textract:DetectDocumentText`, `comprehend:DetectSentiment`, and `comprehend:DetectKeyPhrases`.
- AWS recommends temporary credentials where possible. An IAM user with access keys is acceptable for a short-lived local demo, but not the best long-term setup.
