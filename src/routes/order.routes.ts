import express from "express";
import {
  getAllOrders,
  getOrder,
  createOrder,
  updateOrder,
  deleteOrder,
  getNearbyOrders,
} from "../controllers/order.controller";
import { protect } from "../middleware/auth.middleware";

const router = express.Router();

router.use(protect);

// 1️⃣ Specific route must be first
router.get("/nearby", getNearbyOrders);

// 2️⃣ Standard CRUD
router
  .route("/")
  .get(getAllOrders)
  .post(createOrder);

router
  .route("/:id")
  .get(getOrder)
  .patch(updateOrder)
  .delete(deleteOrder);

export default router;
