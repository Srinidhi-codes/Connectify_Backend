import express from "express"
import { getAllUsers, getAUser, loginUser, myProfile, updateProfile, verifyUser } from "../controllers/userControllers.js";
import { isAuth } from "../middleware/isAuthMiddleware.js";
import { upload } from "../middleware/multer.js";

const router = express.Router();

router.post("/login", loginUser)
router.post("/verify", verifyUser)
router.get("/profile", isAuth, myProfile)
router.get("/user/all", isAuth, getAllUsers)
router.get("/user/:id", getAUser)
router.put("/profile", isAuth, upload.single("image"),updateProfile)

export default router;