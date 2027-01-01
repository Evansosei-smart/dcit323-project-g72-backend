import { Schema, model, models } from "mongoose";

export type ReportStatus = "submitted" | "under_review" | "assigned" | "in_progress" | "resolved" | "rejected";
export type ReportPriority = "low" | "medium" | "high" | "urgent";

const reportSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    location: {
      building: { type: String, required: true, trim: true },
      area: { type: String, trim: true },
      details: { type: String, trim: true }
    },
    status: {
      type: String,
      enum: ["submitted", "under_review", "assigned", "in_progress", "resolved", "rejected"],
      default: "submitted"
    },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    reporter: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    department: { type: Schema.Types.ObjectId, ref: "Department" },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
    attachmentIds: [{ type: Schema.Types.ObjectId, ref: "Attachment" }],
    supporterIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
    resolvedAt: { type: Date }
  },
  { timestamps: true }
);

reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ category: 1, status: 1 });

export const Report = models.Report || model("Report", reportSchema);
