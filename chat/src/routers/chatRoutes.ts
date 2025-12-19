import express from "express"
import { createNewChat, getAllChats, getMessagesByChat, sendMessage, reactToMessage, deleteMessageForEveryone, deleteMessageForMe, deleteChatForMe } from "../controllers/chatController.js";
import { isAuth } from "../middleware/isAuthMiddleware.js";
import { upload } from "../middleware/multer.js";

const router = express.Router();

router.post("/chat/new",isAuth,createNewChat)
router.get("/chat/all",isAuth,getAllChats)
router.post("/message", isAuth, upload.single("image"),sendMessage)
router.put("/message/:messageId/react", isAuth, reactToMessage)
router.get("/message/:chatId", isAuth, getMessagesByChat)
router.delete("/message/delete-everyone", isAuth, deleteMessageForEveryone)
router.delete("/message/delete-me", isAuth, deleteMessageForMe)
router.delete("/chat/:chatId", isAuth, deleteChatForMe)

export default router;