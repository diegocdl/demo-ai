# Terraform setup

This Terraform project provisions the AWS resources used by the demo app:

- one private S3 bucket for the AI photo coach uploads and JSON critiques
- one IAM user for the Next.js app
- one inline IAM policy with:
  - S3 access limited to the demo bucket
  - permissions for the existing Rekognition, Textract, and Comprehend demos
- one IAM access key for that user

## Prerequisites

- Terraform `1.6+`
- An AWS CLI profile or environment credentials with permission to create:
  - S3 buckets
  - IAM users
  - IAM inline policies
  - IAM access keys

## Usage

1. Review `terraform.tfvars.example` and create `terraform.tfvars` if you want to override defaults.
2. Initialize Terraform:

```bash
terraform init
```

3. See the plan:

```bash
terraform plan
```

4. Apply the resources:

```bash
terraform apply
```

5. Read the outputs:

```bash
terraform output
terraform output -raw app_access_key_id
terraform output -raw app_secret_access_key
```

## Security note

This demo intentionally creates an IAM access key in Terraform. That means the secret access key is stored in Terraform state. Treat the state file as sensitive material.

This is acceptable for a small demo, but not a production-grade secret management pattern.

## Destroy

```bash
terraform destroy
```
