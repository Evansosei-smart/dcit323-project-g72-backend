import { Schema, model, models } from "mongoose";

const updateSchema = new Schema(
  {
    report: { type: Schema.Types.ObjectId, ref: "Report", required: true, index: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    previousStatus: { type: String },
    newStatus: { type: String },
    isInternal: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Update = models.Update || model("Update", updateSchema);
