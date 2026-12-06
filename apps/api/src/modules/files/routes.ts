import { randomUUID } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { HttpError } from "../../lib/http";

const uploadSchema = z.object({
  purpose: z.enum(["profile_photo", "payment_slip", "expense_receipt"]),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp", "application/pdf"]),
  size: z.number().int().positive().max(5 * 1024 * 1024),
});

export const filesRoutes: FastifyPluginAsync = async (app) => {
  const c = app.config;
  const s3 =
    c.R2_ACCOUNT_ID && c.R2_ACCESS_KEY_ID && c.R2_SECRET_ACCESS_KEY
      ? new S3Client({
          region: "auto",
          endpoint: `https://${c.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
          credentials: { accessKeyId: c.R2_ACCESS_KEY_ID, secretAccessKey: c.R2_SECRET_ACCESS_KEY },
        })
      : null;

  // The browser uploads straight to R2 with this short-lived URL. Profile photo is part of onboarding.
  app.post("/files/upload-url", { preHandler: app.guard(undefined, { allowOnboarding: true }) }, async (req) => {
    const input = uploadSchema.parse(req.body);
    if (!s3 || !c.R2_BUCKET) throw new HttpError(503, "File storage is not configured");
    const key = `${input.purpose}/${req.user!.id}/${randomUUID()}`;
    const url = await getSignedUrl(
      s3,
      new PutObjectCommand({ Bucket: c.R2_BUCKET, Key: key, ContentType: input.contentType, ContentLength: input.size }),
      { expiresIn: 300 },
    );
    return { key, url, expiresInSeconds: 300 };
  });
  // TODO: POST /files/download-url (signed GET; check the caller may see that object)
};
