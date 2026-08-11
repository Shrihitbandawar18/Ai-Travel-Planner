import express from "express";
import { body } from "express-validator";
import {
  createTrip,
  getTrips,
  getTrip,
  updateTrip,
  deleteTrip,
  duplicateTrip,
  toggleBookmark,
  getStats,
  downloadTripPDF,
  exportTripJSON,
} from "../controllers/tripController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.use(protect);

router.get("/stats/summary", getStats);

router.route("/").get(getTrips).post(
  [
    body("destination").trim().notEmpty().withMessage("Destination is required"),
    body("startDate").isISO8601().withMessage("Valid start date is required"),
    body("endDate").isISO8601().withMessage("Valid end date is required"),
    body("budget").isNumeric().withMessage("Budget must be a number"),
    body("travelers").optional().isInt({ min: 1 }),
  ],
  validate,
  createTrip
);

router.route("/:id").get(getTrip).put(updateTrip).delete(deleteTrip);

router.post("/:id/duplicate", duplicateTrip);
router.put("/:id/bookmark", toggleBookmark);
router.get("/:id/pdf", downloadTripPDF);
router.get("/:id/export", exportTripJSON);

export default router;
