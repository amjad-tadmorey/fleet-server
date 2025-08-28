import express from "express";
import {
    getAllOrders,
    getOrder,
    createOrder,
    updateOrder,
    deleteOrder,
    getNearbyOrders,
} from "../controllers/order.controller";
import { protect, restrictTo } from "../middleware/auth.middleware";
import { createApplication, deleteApplication, getAllApplications, getOneApplication, updateApplication } from "../controllers/application.controller";

const router = express.Router();


// 👤 anyone: create new application
router.post("/", createApplication);

// 👨‍💼 Admin: get application
router.get("/", protect, restrictTo("admin", "super-admin"), getAllApplications);

// 👨‍💼 Admin: get single application
router.get("/:id", protect, restrictTo("admin", "super-admin"), getOneApplication);

// 👨‍💼 Admin: update application
router.patch("/:id", protect, restrictTo("admin", "super-admin"), updateApplication);

// 👨‍💼 Admin: delete application
router.delete("/:id", protect, restrictTo("admin", "super-admin"), deleteApplication);

export default router;
