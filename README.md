# Offers NOW (Hyperlocal Savings Platform)

A full-stack platform connecting local businesses, city franchises, and smart consumers with verified discounts.

## Project Structure

```
Offers/
├── client/          # Frontend React + Vite application
│   ├── src/         # UI Components, Pages, Context, etc.
│   └── package.json
├── server/          # Backend Node.js + Express API
│   ├── src/         # Server entry, routes, services, utilities
│   ├── test/        # Backend tests (node --test)
│   ├── .env.example # Server environment variable template
│   └── package.json
└── package.json     # Root orchestration scripts
```

## Running the Project

### 1. Frontend (Client)
```bash
cd client
npm install
npm run dev
```
Runs at: `http://localhost:5173`

### 2. Backend (Server)
Copy `server/.env.example` to `server/.env` and configure your environment variables:

```bash
cd server
npm install
npm run dev
```
Runs at: `http://localhost:5000`

### 3. Tests & Verification
```bash
# Backend tests
npm --prefix server test

# Frontend lint & production build
npm --prefix client run lint
npm --prefix client run build
```

## Amazon S3 Image Upload Setup

Image uploads (`POST /api/upload/image`) accept a base64 data URI or remote `http(s)://` image URL (up to 10 MB decoded), validate and optimize images with Sharp (auto-orient, max width `1200px` without enlargement, static images encoded as WebP at quality `82`), and upload them to Amazon S3 using the AWS SDK v3 (`@aws-sdk/client-s3`).

### Environment Variables (`server/.env`)

- `AWS_REGION`: AWS region of the target bucket (e.g. `ap-south-1`).
- `AWS_S3_BUCKET`: S3 bucket name.
- `AWS_S3_PUBLIC_BASE_URL` *(optional, recommended)*: Base URL of your CloudFront distribution or CDN (e.g. `https://d1234567890.cloudfront.net`).
- `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` *(optional)*: Leave unset in production to use IAM roles / instance profiles / OIDC via the standard AWS SDK v3 credential chain. Only set locally if not using `~/.aws/credentials`.

### Serving Images Safely (Private Bucket + CloudFront OAC Recommended)

Uploaded offer image URLs are persisted in the database (`offers.banner_image`, `offers.store_front_image`, `offers.gallery`) and displayed publicly to consumers.

- **Recommended (Private Bucket + CloudFront OAC)**: Keep **Block all public access** enabled on the S3 bucket, configure a CloudFront distribution with **Origin Access Control (OAC)** granting read-only `s3:GetObject` to CloudFront, and set `AWS_S3_PUBLIC_BASE_URL` to the CloudFront domain.
- **Alternative (Read-Only S3 Prefix Policy)**: If serving directly from S3 without CloudFront (`AWS_S3_PUBLIC_BASE_URL` unset), keep **ACLs disabled** (`BucketOwnerEnforced`) and attach a **read-only** bucket policy allowing `s3:GetObject` only on `arn:aws:s3:::YOUR_BUCKET/offers-now/*`. Never allow public `s3:PutObject`, `s3:DeleteObject`, or `s3:ListBucket`.

### Server IAM Permissions

Grant the backend IAM role (or local IAM user) least-privilege upload access:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject"],
      "Resource": "arn:aws:s3:::YOUR_BUCKET/offers-now/*"
    }
  ]
}
```

### S3 CORS Configuration

Because uploads go through the Express backend (`POST /api/upload/image`), the browser does not upload directly to S3. Only configure S3 CORS if you also load images with `crossOrigin` / `fetch()` from the browser:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedOrigins": [
      "http://localhost:5173",
      "https://offers-3wf5.vercel.app"
    ],
    "MaxAgeSeconds": 3600
  }
]
```
