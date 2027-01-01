
import type { Response } from "express";
import mongoose from "mongoose";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import { Department } from "../models/department.model";

export async function createDepartment(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const { name, description, contactEmail } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Department name is required."
      });
    }

    const department = await Department.create({
      name: name.trim(),
      description,
      contactEmail
    });

    return res.status(201).json({
      message: "Department created successfully.",
      department
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A department with this name already exists."
      });
    }

    return res.status(500).json({
      message: "Failed to create department."
    });
  }
}

export async function getDepartments(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const departments = await Department.find({ isActive: true })
      .sort({ name: 1 });

    return res.status(200).json({
      count: departments.length,
      departments
    });
  } catch {
    return res.status(500).json({
      message: "Failed to retrieve departments."
    });
  }
}

export async function getDepartmentById(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid department ID."
      });
    }

    const department = await Department.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!department) {
      return res.status(404).json({
        message: "Department not found."
      });
    }

    return res.status(200).json({ department });
  } catch {
    return res.status(500).json({
      message: "Failed to retrieve department."
    });
  }
}

export async function updateDepartment(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid department ID."
      });
    }

    const { name, description, contactEmail } = req.body;

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({
        message: "Department name cannot be empty."
      });
    }

    const department = await Department.findOneAndUpdate(
      { _id: req.params.id, isActive: true },
      { $set: { name, description, contactEmail } },
      { new: true, runValidators: true }
    );

    if (!department) {
      return res.status(404).json({
        message: "Department not found."
      });
    }

    return res.status(200).json({
      message: "Department updated successfully.",
      department
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A department with this name already exists."
      });
    }

    return res.status(500).json({
      message: "Failed to update department."
    });
  }
}

export async function deleteDepartment(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid department ID."
      });
    }

    const department = await Department.findOneAndUpdate(
      { _id: req.params.id, isActive: true },
      { $set: { isActive: false } },
      { new: true }
    );

    if (!department) {
      return res.status(404).json({
        message: "Department not found."
      });
    }

    return res.status(200).json({
      message: "Department deactivated successfully."
    });
  } catch {
    return res.status(500).json({
      message: "Failed to deactivate department."
    });
  }
}
