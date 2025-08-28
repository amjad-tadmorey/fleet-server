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

const router = express.Router();

router.use(protect);

// 🚖 Driver: nearby orders
router.get("/nearby", restrictTo("driver", 'admin', 'super-admin'), getNearbyOrders);

// 👤 User: create new order
router.post("/", restrictTo("user"), createOrder);

// 👤 User/Admin: get orders
router.get("/", restrictTo("user", "admin", "super-admin", "driver"), getAllOrders);

// 👤 User/Admin: get single order
router.get("/:id", restrictTo("user", "admin", "super-admin"), getOrder);

// 🚖 Driver: update order status (accept, complete)
// 👨‍💼 Admins: full update
router.patch("/:id", restrictTo("driver", "admin", "super-admin", "user"), updateOrder);

// 👨‍💼 Admins: delete order
router.delete("/:id", restrictTo("admin", "super-admin"), deleteOrder);

export default router;
