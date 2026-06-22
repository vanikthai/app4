import multer from "multer";
import sharp from "sharp";
import path from "path";
import fs from "fs";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },

  fileFilter(req, file, cb) {

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("อนุญาตเฉพาะ JPG PNG WEBP"));
    }

    cb(null, true);
  },
});

export const uploadProfilePicture = [

  upload.single("profile"),

  async (req, res, next) => {

    try {

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "กรุณาเข้าสู่ระบบก่อนอัปโหลดรูปภาพ"
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "ไม่พบไฟล์รูปภาพ"
        });
      }

      const user = req.user;

      const profileDir = path.join(process.cwd(), "public", "profile");

      fs.mkdirSync(profileDir, { recursive: true });

      const filename = `${user.id}_profile.jpg`;

      const filepath = path.join(profileDir, filename);

      /**
       * เขียนไฟล์ใหม่ทับของเดิม
       */
      const buffer = await sharp(req.file.buffer)
        .resize(256, 256, { fit: "cover" })
        .jpeg({ quality: 80 })
        .toBuffer();

      fs.writeFileSync(filepath, buffer);

      req.profileImagePath = `/profile/${filename}`;

      console.log("✅ Profile picture overwritten:", filepath);

      next();

    } catch (err) {

      console.error("Upload profile error:", err);

      next(err);

    }

  }
];