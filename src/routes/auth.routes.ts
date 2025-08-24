import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { protect, restrictTo } from "../middleware/auth.middleware";

const router = Router();

// ----------------------
// Normal  user creation
router.post(
    "/users",
    authController.signup
);

// ----------------------
// Super Admin creates user 
router.post(
    "/users/admin",
    protect,               // must be logged in
    restrictTo('admin'),   // only Super Admin/
    authController.createDriverUser
);
router.post(
    "/users/super-admin",
    protect,               // must be logged in
    restrictTo('super-admin'),   // only Super Admin/
    authController.createAdminUser
);

// ----------------------
// Other auth routes
router.post("/login-driver", authController.loginDriver);
router.post("/login", authController.login);
router.post("/forgotPin", authController.forgotPin);
router.patch("/resetPin/:token", authController.resetPin);

export default router;
