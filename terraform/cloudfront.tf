resource "aws_cloudfront_distribution" "dist" {
  # Private bucket read through its REST endpoint, with requests signed by
  # CloudFront (Origin Access Control). The id is unchanged: the deploy job
  # finds the distribution to invalidate by this origin id.
  origin {
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_id                = aws_s3_bucket.site.id
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }
  enabled             = true
  is_ipv6_enabled     = true
  http_version        = "http2and3"
  default_root_object = "index.html"

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  aliases = [var.domain_name]

  default_cache_behavior {
    allowed_methods  = ["GET", "HEAD"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = aws_s3_bucket.site.id

    # TTLs follow the Cache-Control set on each object at upload
    # (see the deploy-aws job in .github/workflows/main.yml).
    cache_policy_id            = data.aws_cloudfront_cache_policy.caching_optimized.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.security.id

    viewer_protocol_policy = "redirect-to-https"
    compress               = true

    # /equipe/ -> /equipe/index.html, /equipe -> 301 /equipe/
    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.index_rewrite.arn
    }
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.cert.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  # Missing pages get a real 404 status (not the homepage with a 200).
  # S3 answers 403 for missing keys, as CloudFront is not granted s3:ListBucket.
  dynamic "custom_error_response" {
    for_each = ["403", "404"]
    content {
      error_code            = custom_error_response.value
      error_caching_min_ttl = 60
      response_code         = "404"
      response_page_path    = "/404.html"
    }
  }
}

resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "dentiste-auterive"
  description                       = "CloudFront access to the private site bucket"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_function" "index_rewrite" {
  name    = "dentiste-auterive-index-rewrite"
  runtime = "cloudfront-js-2.0"
  comment = "Serve index.html for directory URLs, add the trailing slash"
  publish = true
  code    = file("${path.module}/functions/index-rewrite.js")
}

data "aws_cloudfront_cache_policy" "caching_optimized" {
  name = "Managed-CachingOptimized"
}

resource "aws_cloudfront_response_headers_policy" "security" {
  name    = "dentiste-auterive-security-headers"
  comment = "Security headers for the dentiste-auterive static site"

  security_headers_config {
    strict_transport_security {
      access_control_max_age_sec = 31536000
      include_subdomains         = false
      preload                    = false
      override                   = true
    }
    content_type_options {
      override = true
    }
    frame_options {
      frame_option = "DENY"
      override     = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
  }

  custom_headers_config {
    # Report-Only: violations show in the browser console but nothing is
    # blocked. Once verified on the live site, rename the header to
    # "Content-Security-Policy" to enforce it.
    # 'unsafe-inline' is required: Nuxt inlines a per-build config script
    # and styles in every page, so hashes would change on each deploy.
    items {
      header   = "Content-Security-Policy-Report-Only"
      override = true
      value = join("; ", [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "frame-src https://www.youtube-nocookie.com https://www.google.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "upgrade-insecure-requests",
      ])
    }
    items {
      header   = "Permissions-Policy"
      override = true
      value    = "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
    }
  }
}