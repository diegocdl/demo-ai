output "aws_region" {
  description = "AWS region for the provisioned resources."
  value       = var.aws_region
}

output "s3_bucket_name" {
  description = "Private S3 bucket used by the AI photo coach."
  value       = aws_s3_bucket.photo_coach.bucket
}

output "app_iam_user_name" {
  description = "IAM user created for the demo application."
  value       = aws_iam_user.app.name
}

output "app_access_key_id" {
  description = "Access key ID for the demo application IAM user."
  value       = aws_iam_access_key.app.id
}

output "app_secret_access_key" {
  description = "Secret access key for the demo application IAM user."
  value       = aws_iam_access_key.app.secret
  sensitive   = true
}
