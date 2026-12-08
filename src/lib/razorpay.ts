import crypto from "crypto";
import Razorpay from "razorpay";

export type RazorpayMode = "test" | "live";

export interface RazorpayConfig {
  mode: RazorpayMode;
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  isConfigured: boolean;
}

export function getRazorpayConfig(): RazorpayConfig {
  const rawMode = (process.env.RAZORPAY_MODE || "test").toLowerCase();
  const mode: RazorpayMode = rawMode === "live" ? "live" : "test";

  const keyId =
    mode === "live"
      ? process.env.RAZORPAY_LIVE_KEY_ID || process.env.RAZORPAY_KEY_ID || ""
      : process.env.RAZORPAY_TEST_KEY_ID || process.env.RAZORPAY_KEY_ID || "";

  const keySecret =
    mode === "live"
      ? process.env.RAZORPAY_LIVE_KEY_SECRET ||
        process.env.RAZORPAY_KEY_SECRET ||
        ""
      : process.env.RAZORPAY_TEST_KEY_SECRET ||
        process.env.RAZORPAY_KEY_SECRET ||
        "";

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";

  return {
    mode,
    keyId: keyId.trim(),
    keySecret: keySecret.trim(),
    webhookSecret: webhookSecret.trim(),
    isConfigured: Boolean(keyId.trim() && keySecret.trim()),
  };
}

export function createRazorpayClient(): {
  client: Razorpay;
  config: RazorpayConfig;
} {
  const config = getRazorpayConfig();
  if (!config.isConfigured) {
    throw new Error(
      `Razorpay ${config.mode.toUpperCase()} credentials are not configured. Set RAZORPAY_${config.mode.toUpperCase()}_KEY_ID and RAZORPAY_${config.mode.toUpperCase()}_KEY_SECRET in .env.local.`
    );
  }
  const client = new Razorpay({
    key_id: config.keyId,
    key_secret: config.keySecret,
  });
  return { client, config };
}

export function verifyRazorpayPaymentSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  secret?: string;
}): boolean {
  const config = getRazorpayConfig();
  const secret = params.secret ?? config.keySecret;
  if (!secret) return false;

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  const actualBuf = Buffer.from(params.razorpaySignature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyRazorpayWebhookSignature(params: {
  rawBody: string;
  signature: string;
  webhookSecret?: string;
}): boolean {
  const config = getRazorpayConfig();
  const secret = params.webhookSecret ?? config.webhookSecret;
  if (!secret || !params.signature) return false;

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(params.rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  const actualBuf = Buffer.from(params.signature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
