const express = require("express");
const router = express.Router();
const {
  getLawyers,
  getLawyerById,
  createLawyer,
  updateLawyer,
  deleteLawyer,
} = require("../controllers/lawyerController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.route("/").get(getLawyers).post(createLawyer);
router.route("/:id").get(getLawyerById).put(updateLawyer).delete(deleteLawyer);

module.exports = router;
