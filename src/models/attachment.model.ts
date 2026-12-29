import { Schema, model, models } from "mongoose";

const attachmentSchema = new Schema(
  {
    report: { type: Schema.Types.ObjectId, ref: "Report", required: true, index: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    storageUrl: { type: String, required: true },
    storageKey: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true, min: 1 }
  },
  { timestamps: true }
);

export const Attachment = models.Attachment || model("Attachment", attachmentSchema);
