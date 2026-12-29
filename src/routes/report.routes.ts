
import { Router } from "express";
import {
  createReport,
  getReports,
  getReportById,
  updateReport,
  deleteReport
} from "../controllers/report.controller";
import {
  toggleUpvote,
  getReportUpdates,
  addReportUpdate,
  addReportAttachment
} from "../controllers/report-extras.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);

router.post("/", createReport);
router.get("/", getReports);
router.get("/:id", getReportById);
router.patch("/:id", updateReport);
router.delete("/:id", deleteReport);
router.post("/:id/upvote", toggleUpvote);
router.get("/:id/updates", getReportUpdates);
router.post("/:id/updates", addReportUpdate);
router.post("/:id/attachments", addReportAttachment);

export default router;
