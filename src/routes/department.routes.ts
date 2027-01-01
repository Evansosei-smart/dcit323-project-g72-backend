
import { Router } from "express";
import {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
} from "../controllers/department.controller";
import { requireAuth, allowRoles } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);

router.post("/", allowRoles("admin"), createDepartment);
router.get("/", getDepartments);
router.get("/:id", getDepartmentById);
router.patch("/:id", allowRoles("admin"), updateDepartment);
router.delete("/:id", allowRoles("admin"), deleteDepartment);

export default router;
