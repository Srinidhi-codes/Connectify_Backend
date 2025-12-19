import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/clodinary.js";
const storage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => ({
        folder: "connectify/users",
        public_id: `avatar_${Date.now()}`,
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [
            { width: 512, height: 512, crop: "limit" },
            { quality: "auto" },
        ],
    }),
});
export const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter(req, file, cb) {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        }
        else {
            cb(new Error("Only image files are allowed"));
        }
    },
});
