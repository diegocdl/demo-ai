# Cloud AI Demo App

A Next.js demo app that combines:

- `Amazon Rekognition` for image labels
- `Amazon Textract` for document OCR
- `Amazon Comprehend` for sentiment and key phrases
- `AI Photo Coach`, powered by OpenAI models hosted in Azure Foundry, with uploads and critique results stored in private AWS S3

## What changed

The app now includes:

- a fourth homepage panel for photo analysis
- Azure Foundry OpenAI-compatible inference through the Vercel AI SDK
- private AWS S3 storage for uploaded photos and `result.json` critique payloads
- a Terraform project that provisions the S3 bucket, IAM user, IAM policy, and access key used by the app

## Prerequisites

- `Node 20`
- `npm`
- `Terraform 1.6+`
- an AWS account with permissions to create:
  - S3 buckets
  - IAM users
  - IAM inline policies
  - IAM access keys
- an Azure Foundry / Azure OpenAI-compatible deployment with:
  - a base URL
  - an API key
  - a deployment name for an image-capable model

## Local setup

### 1. Switch to Node 20

This repo includes an `.nvmrc`.

```bash
nvm install 20
nvm use
node -v
```

### 2. Install dependencies

```bash
npm install
```

### 3. Provision AWS resources with Terraform

The Terraform project lives in `infra/terraform`.

```bash
cd infra/terraform
terraform init
terraform plan
terraform apply
```

Terraform creates:

- one private S3 bucket
- one IAM user for the app
- one IAM access key
- one IAM inline policy with:
  - S3 access to the new bucket
  - `rekognition:DetectLabels`
  - `textract:DetectDocumentText`
  - `comprehend:DetectSentiment`
  - `comprehend:DetectKeyPhrases`

That means the Terraform-created AWS user powers both:

- the existing AWS AI demos
- the new S3-backed `AI Photo Coach`

### 4. Read the Terraform outputs

From `infra/terraform`:

```bash
terraform output
terraform output -raw aws_region
terraform output -raw s3_bucket_name
terraform output -raw app_access_key_id
terraform output -raw app_secret_access_key
```

### 5. Create `.env.local`

From the repo root:

```bash
cp .env.example .env.local
```

Fill it with:

```bash
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-terraform-access-key-id
AWS_SECRET_ACCESS_KEY=your-terraform-secret-access-key
S3_BUCKET_NAME=your-terraform-bucket-name
AZURE_OPENAI_BASE_URL=https://your-resource.openai.azure.com/openai/v1
AZURE_OPENAI_API_KEY=your-azure-openai-api-key
AZURE_OPENAI_MODEL=your-azure-deployment-name
AZURE_OPENAI_API_VERSION=
```

### 6. Start the app

```bash
npm run dev
```

Open `http://localhost:3000`.

## Azure Foundry configuration

The `AI Photo Coach` route uses OpenAI models hosted in Azure Foundry through an OpenAI-compatible endpoint.

Required variables:

- `AZURE_OPENAI_BASE_URL`
- `AZURE_OPENAI_API_KEY`
- `AZURE_OPENAI_MODEL`

Optional:

- `AZURE_OPENAI_API_VERSION`

Expected values:

- `AZURE_OPENAI_BASE_URL`
  Example: `https://your-resource.openai.azure.com/openai/v1`
- `AZURE_OPENAI_MODEL`
  This should be your deployment name, not a generic marketing model label

The app sends image bytes to the Next.js server first, then the server sends them to Azure for inference.

## AWS usage in this app

AWS is now used in two ways:

### Existing demos

- Rekognition
- Textract
- Comprehend

### New photo coach storage

Each successful photo analysis stores:

- the original photo in S3
- the critique JSON as `analyses/{analysisId}/result.json`

The bucket is private. Storage is not shown in the UI yet.

## Terraform details

Terraform files are in `infra/terraform`.

Main resources:

- `aws_s3_bucket`
- `aws_s3_bucket_versioning`
- `aws_s3_bucket_server_side_encryption_configuration`
- `aws_s3_bucket_public_access_block`
- `aws_s3_bucket_ownership_controls`
- `aws_iam_user`
- `aws_iam_user_policy`
- `aws_iam_access_key`

### Validate the Terraform project

```bash
terraform -chdir=infra/terraform validate
```

### Destroy the demo resources

```bash
terraform -chdir=infra/terraform destroy
```

## Security note

This demo intentionally creates an IAM access key with Terraform.

That means:

- the secret access key is stored in Terraform state
- the Terraform state file must be treated as sensitive

This is acceptable for a local demo, but not the right pattern for production.

## Running the demos

### Rekognition

Upload an image and the app returns the strongest detected labels.

### Textract

Upload a document image or PDF and the app returns extracted line text.

### Comprehend

Paste text and the app returns sentiment plus key phrases.

### AI Photo Coach

Upload a JPG, PNG, or WebP image up to `5 MB`.

The app:

- analyzes composition, lighting, focus, and storytelling
- returns a scorecard and commentary
- stores the original image and critique JSON in S3

## Costs and pricing model

This setup does **not** provision always-on compute resources (no EC2, ECS, EKS, RDS, or Lambda in this repo).

That means there is no "server running cost" added by this Terraform project itself. Pricing is mainly **usage-based**:

- Azure Foundry OpenAI inference: charged by model/token usage
- AWS AI APIs:
  - Rekognition: charged per API image request
  - Textract: charged per processed page
  - Comprehend: charged per text units processed
- AWS S3:
  - charged for stored GB-months
  - charged for requests (PUT/GET/LIST, etc.)
  - transfer charges may apply depending on traffic patterns

Notes:

- If you do not use the app, API costs stay near zero.
- If you keep uploaded files in S3, you still pay storage for retained objects.
- IAM users/access keys do not by themselves create meaningful runtime cost.

Official pricing pages:

- Azure OpenAI pricing: https://azure.microsoft.com/pricing/details/cognitive-services/openai-service/
- AWS Rekognition pricing: https://aws.amazon.com/rekognition/pricing/
- AWS Textract pricing: https://aws.amazon.com/textract/pricing/
- AWS Comprehend pricing: https://aws.amazon.com/comprehend/pricing/
- AWS S3 pricing: https://aws.amazon.com/s3/pricing/

## Privacy

- uploaded images are stored in a private S3 bucket
- critique payloads are stored in S3 as JSON

## Notes

- credentials stay server-side
- this repo currently targets Node 20
- the current storage layout is a good base for adding visible history later
