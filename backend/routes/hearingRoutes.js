const express = require("express");
const router = express.Router();
const {
  getHearings,
  getHearingById,
  createHearing,
  updateHearing,
  deleteHearing,
} = require("../controllers/hearingController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.route("/").get(getHearings).post(createHearing);
router.route("/:id").get(getHearingById).put(updateHearing).delete(deleteHearing);

module.exports = router;
