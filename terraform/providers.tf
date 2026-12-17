terraform {
  # Plans and applies run in Terraform Cloud: its workspace setting
  # "Terraform Version" must satisfy this constraint.
  required_version = ">= 1.17.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "6.75.0"
    }
  }
}
