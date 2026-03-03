resource "random_string" "bucket_suffix" {
  length  = 6
  upper   = false
  special = false
}

locals {
  normalized_app_name = replace(lower(var.app_name), "_", "-")
  normalized_env      = replace(lower(var.environment), "_", "-")
  bucket_name = coalesce(
    var.bucket_name_override,
    "${local.normalized_app_name}-${local.normalized_env}-${random_string.bucket_suffix.result}"
  )
  iam_user_name = "${local.normalized_app_name}-${local.normalized_env}-app"
}

resource "aws_s3_bucket" "photo_coach" {
  bucket = local.bucket_name

  tags = {
    Application = var.app_name
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

resource "aws_s3_bucket_versioning" "photo_coach" {
  bucket = aws_s3_bucket.photo_coach.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "photo_coach" {
  bucket = aws_s3_bucket.photo_coach.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "photo_coach" {
  bucket = aws_s3_bucket.photo_coach.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "photo_coach" {
  bucket = aws_s3_bucket.photo_coach.id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_iam_user" "app" {
  name = local.iam_user_name

  tags = {
    Application = var.app_name
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

resource "aws_iam_user_policy" "app" {
  name = "${local.iam_user_name}-policy"
  user = aws_iam_user.app.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "ListBucket"
        Effect = "Allow"
        Action = ["s3:ListBucket"]
        Resource = [
          aws_s3_bucket.photo_coach.arn
        ]
      },
      {
        Sid    = "ReadWriteAnalysisObjects"
        Effect = "Allow"
        Action = [
          "s3:PutObject",
          "s3:GetObject",
          "s3:DeleteObject"
        ]
        Resource = [
          "${aws_s3_bucket.photo_coach.arn}/analyses/*"
        ]
      },
      {
        Sid    = "ExistingAwsAIDemos"
        Effect = "Allow"
        Action = [
          "rekognition:DetectLabels",
          "textract:DetectDocumentText",
          "comprehend:DetectSentiment",
          "comprehend:DetectKeyPhrases"
        ]
        Resource = "*"
      }
    ]
  })
}

resource "aws_iam_access_key" "app" {
  user = aws_iam_user.app.name
}
