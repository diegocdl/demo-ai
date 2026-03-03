variable "aws_region" {
  description = "AWS region for the demo resources."
  type        = string
  default     = "us-east-1"
}

variable "app_name" {
  description = "Application name used in resource naming."
  type        = string
  default     = "demo-aws-ai"
}

variable "environment" {
  description = "Environment name used in resource naming."
  type        = string
  default     = "dev"
}

variable "bucket_name_override" {
  description = "Optional exact bucket name override. Leave null to use the generated name."
  type        = string
  default     = null
}
