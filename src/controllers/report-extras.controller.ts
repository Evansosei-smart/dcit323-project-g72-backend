import type { Response } from "express";
import mongoose from "mongoose";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import { Attachment } from "../models/attachment.model";
import { Report } from "../models/report.model";
import { Update } from "../models/update.model";

export async function toggleUpvote(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid report ID." });
    }

    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({ message: "Report not found." });
    }

    const userId = new mongoose.Types.ObjectId(req.user!.id);
    const alreadySupported = report.supporterIds.some(
      (sid: mongoose.Types.ObjectId) => String(sid) === req.user!.id
    );

    if (alreadySupported) {
      report.supporterIds = report.supporterIds.filter(
        (sid: mongoose.Types.ObjectId) => String(sid) !== req.user!.id
      );
    } else {
      report.supporterIds.push(userId);
    }

    await report.save();

    return res.status(200).json({
      upvoted: !alreadySupported,
      upvotes: report.supporterIds.length,
    });
  } catch {
    return res.status(500).json({ message: "Could not toggle upvote." });
  }
}

export async function getReportUpdates(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid report ID." });
    }

    const updates = await Update.find({ report: id })
      .populate("author", "name role")
      .sort({ createdAt: 1 });

    return res.status(200).json({ count: updates.length, updates });
  } catch {
    return res.status(500).json({ message: "Could not retrieve updates." });
  }
}

export async function addReportUpdate(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { message, isInternal } = req.body as {
      message?: string;
      isInternal?: boolean;
    };

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid report ID." });
    }
    if (!message?.trim()) {
      return res.status(400).json({ message: "Update message is required." });
    }

    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({ message: "Report not found." });
    }

    const update = await Update.create({
      report: id,
      author: req.user!.id,
      message: message.trim(),
      isInternal: req.user!.role === "student" ? false : Boolean(isInternal),
    });

    await update.populate("author", "name role");

    return res.status(201).json({ message: "Update added.", update });
  } catch {
    return res.status(500).json({ message: "Could not add update." });
  }
}

export async function addReportAttachment(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { storageUrl, storageKey, originalName, mimeType, sizeBytes } =
      req.body as {
        storageUrl?: string;
        storageKey?: string;
        originalName?: string;
        mimeType?: string;
        sizeBytes?: number;
      };

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid report ID." });
    }
    if (!storageUrl || !originalName || !mimeType || !sizeBytes) {
      return res.status(400).json({
        message: "storageUrl, originalName, mimeType, and sizeBytes are required.",
      });
    }

    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({ message: "Report not found." });
    }

    const attachment = await Attachment.create({
      report: id,
      uploadedBy: req.user!.id,
      storageUrl,
      storageKey: storageKey || originalName,
      originalName,
      mimeType,
      sizeBytes,
    });

    report.attachmentIds.push(attachment._id);
    await report.save();

    return res.status(201).json({ message: "Attachment added.", attachment });
  } catch {
    return res.status(500).json({ message: "Could not add attachment." });
  }
}
