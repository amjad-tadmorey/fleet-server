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


// ----------------------
// Basic CRUD routes
router.get(
    "/users",
    protect,
    restrictTo("admin", "super-admin"),
    authController.getAllUsers
);

router.get(
    "/users/:id",
    protect,
    restrictTo("admin", "super-admin"),
    authController.getOneUser
);

router.patch(
    "/users/:id",
    protect,
    restrictTo("admin", "super-admin"),
    authController.updateUser
);

router.delete(
    "/users/:id",
    protect,
    restrictTo("super-admin"), // only super-admin can delete
    authController.deleteUser
);

export default router;
