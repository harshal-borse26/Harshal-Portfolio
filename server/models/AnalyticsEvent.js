import mongoose from "mongoose";

const analyticsEventSchema = new mongoose.Schema({
  visitorHash: { type: String, required: true, index: true },
  sessionId: { type: String, required: true, index: true },
  type: {
    type: String,
    enum: ["pageview", "section_view", "click", "conversion", "session_end"],
    required: true,
  },
  path: { type: String, maxlength: 120 },
  section: { type: String, maxlength: 40 },
  target: { type: String, maxlength: 160 },
  label: { type: String, maxlength: 100 },
  durationMs: { type: Number, min: 0, max: 7200000 },
  maxScrollPct: { type: Number, min: 0, max: 100 },
  referrerDomain: { type: String, maxlength: 120 },
  utmSource: { type: String, maxlength: 60 },
  utmMedium: { type: String, maxlength: 60 },
  utmCampaign: { type: String, maxlength: 80 },
  country: { type: String, maxlength: 10 },
  city: { type: String, maxlength: 80 },
  browser: { type: String, maxlength: 40 },
  os: { type: String, maxlength: 40 },
  deviceType: { type: String, enum: ["desktop", "mobile", "tablet"] },
  createdAt: { type: Date, default: Date.now },
});

analyticsEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });
analyticsEventSchema.index({ type: 1, createdAt: -1 });
analyticsEventSchema.index({ visitorHash: 1, createdAt: -1 });
analyticsEventSchema.index({ sessionId: 1, type: 1 });

export default mongoose.models.AnalyticsEvent ||
  mongoose.model("AnalyticsEvent", analyticsEventSchema);
