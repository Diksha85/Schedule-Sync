import express from "express";
import multer from "multer";
import {
  getSignup,
  postSignup,
  getLogin,
  postLogin,
  getDashboard,
} from "../controllers/authController.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: "public/uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

router.get("/", (req, res) => res.redirect("/login"));

router.get("/signup", getSignup);
router.post("/signup", upload.single("profilePic"), postSignup);

router.get("/login", getLogin);
router.post("/login", postLogin);

router.get("/dashboard", getDashboard);
router.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("❌ Error destroying session:", err);
      return res.status(500).send("Logout failed");
    }
    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
});


export default router;
