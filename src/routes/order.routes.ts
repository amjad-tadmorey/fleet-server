import express from "express";
import {
  getAllOrders,
  getOrder,
  createOrder,
  updateOrder,
  deleteOrder,
  getOrdersForDriver,
  cancelRequest,
  cancelOrder,
} from "../controllers/order.controller";
import { protect, restrictTo } from "../middleware/auth.middleware";

const router = express.Router();

router.use(protect);

// 🚖 Driver: nearby orders
router.get("/nearby", restrictTo("driver", 'admin', 'super-admin'), getOrdersForDriver);

// 👤 User: create new order
router.post("/", restrictTo("user"), createOrder);

// 👤 User/Admin: get orders
router.get("/", restrictTo("user", "admin", "super-admin"), getAllOrders);

// 👤 User/Admin: get single order
router.get("/:id", restrictTo("user", "admin", "super-admin"), getOrder);

// 🚖 Driver: update order status (accept, complete)
// 👨‍💼 Admins: full update
router.patch("/:id", restrictTo("driver", "admin", "super-admin", "user"), updateOrder);
router.patch("/cancel-request/:id", restrictTo("driver", "admin", "super-admin", "user"), cancelRequest);
router.patch("/cancel-order/:id", restrictTo("driver", "admin", "super-admin", "user"), cancelOrder);

// 👨‍💼 Admins: delete order
router.delete("/:id", restrictTo("admin", "super-admin"), deleteOrder);

export default router;
