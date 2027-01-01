
import type { Response } from "express";
import mongoose from "mongoose";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import { Report } from "../models/report.model";
import { Category } from "../models/category.model";

const validStatuses = [
  "submitted",
  "under_review",
  "assigned",
  "in_progress",
  "resolved",
  "rejected"
];

const validPriorities = ["low", "medium", "high", "urgent"];

// CREATE REPORT
export async function createReport(req: AuthenticatedRequest, res: Response) {
  try {
    const { title, description, location, category } = req.body;

    if (!title || !description || !location?.building || !category) {
      return res.status(400).json({
        message: "Title, description, building and category are required."
      });
    }

    if (!mongoose.isValidObjectId(category)) {
      return res.status(400).json({ message: "Invalid category ID." });
    }

    const selectedCategory = await Category.findOne({
      _id: category,
      isActive: true
    });

    if (!selectedCategory) {
      return res.status(400).json({ message: "Category not found or inactive." });
    }

    const report = await Report.create({
      title,
      description,
      location,
      category,
      reporter: req.user!.id,
      status: "submitted",
      priority: "medium"
    });

    return res.status(201).json({
      message: "Report created successfully.",
      report
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not create report.",
      error: error instanceof Error ? error.message : "Unknown error"
    });
  }
}

// GET ALL REPORTS
export async function getReports(req: AuthenticatedRequest, res: Response) {
  try {
    const { status, category } = req.query;

    const filter: Record<string, unknown> = {};

    if (status) {
      if (!validStatuses.includes(String(status))) {
        return res.status(400).json({ message: "Invalid report status." });
      }
      filter.status = status;
    }

    if (category) {
      if (!mongoose.isValidObjectId(String(category))) {
        return res.status(400).json({ message: "Invalid category ID." });
      }
      filter.category = category;
    }

    const reports = await Report.find(filter)
      .populate("category", "name description")
      .populate("department", "name")
      .populate("assignedTo", "name")
      .select("-__v")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: reports.length,
      reports
    });
  } catch {
    return res.status(500).json({ message: "Could not retrieve reports." });
  }
}

// GET ONE REPORT
export async function getReportById(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid report ID." });
    }

    const report = await Report.findById(id)
      .populate("category", "name description")
      .populate("department", "name")
      .populate("assignedTo", "name")
      .select("-__v");

    if (!report) {
      return res.status(404).json({ message: "Report not found." });
    }

    return res.status(200).json({ report });
  } catch {
    return res.status(500).json({ message: "Could not retrieve report." });
  }
}

// UPDATE REPORT
export async function updateReport(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid report ID." });
    }

    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({ message: "Report not found." });
    }

    const isAdmin = req.user!.role === "admin";
    const isStaff = req.user!.role === "staff";
    const isOwner = String(report.reporter) === req.user!.id;

    if (!isAdmin && !isStaff && !isOwner) {
      return res.status(403).json({ message: "You cannot update this report." });
    }

    const allowedFields = isAdmin
      ? ["title", "description", "location", "status", "priority", "department", "assignedTo"]
      : isStaff
        ? ["title", "description", "location", "status", "priority"]
        : ["title", "description", "location"];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        (report as any)[field] = req.body[field];
      }
    }

    if (req.body.status === "resolved") {
      report.resolvedAt = new Date();
    } else if (req.body.status && req.body.status !== "resolved") {
      report.resolvedAt = undefined;
    }

    await report.save();

    return res.status(200).json({
      message: "Report updated successfully.",
      report
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not update report.",
      error: error instanceof Error ? error.message : "Unknown error"
    });
  }
}

// DELETE REPORT
export async function deleteReport(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid report ID." });
    }

    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({ message: "Report not found." });
    }

    const canDelete =
      req.user!.role === "admin" ||
      (req.user!.role === "student" && String(report.reporter) === req.user!.id);

    if (!canDelete) {
      return res.status(403).json({ message: "You cannot delete this report." });
    }

    await report.deleteOne();

    return res.status(200).json({ message: "Report deleted successfully." });
  } catch {
    return res.status(500).json({ message: "Could not delete report." });
  }
}
