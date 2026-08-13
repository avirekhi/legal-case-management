const express = require("express");
const router = express.Router();
const {
  getCases,
  getCaseById,
  createCase,
  updateCase,
  deleteCase,
  addDocument,
  deleteDocument,
} = require("../controllers/caseController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.route("/").get(getCases).post(createCase);
router.route("/:id").get(getCaseById).put(updateCase).delete(deleteCase);
router.route("/:id/documents").post(addDocument);
router.route("/:id/documents/:docId").delete(deleteDocument);

module.exports = router;
