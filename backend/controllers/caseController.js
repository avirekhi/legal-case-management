const Case = require("../models/Case");
const Hearing = require("../models/Hearing");

// @desc    Get all cases (supports search & filter)
// @route   GET /api/cases?search=&status=&caseType=
// @access  Private
const Case = require("../models/Case");
const Hearing = require("../models/Hearing");
const Lawyer = require("../models/Lawyer");

// @desc    Get all cases (supports search, filter & "mine")
// @route   GET /api/cases?search=&status=&caseType=&mine=true
// @access  Private
const getCases = async (req, res, next) => {
  try {
    const { search, status, caseType, mine } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    if (caseType) {
      query.caseType = caseType;
    }

    if (search) {
      query.$or = [
        { caseNumber: { $regex: search, $options: "i" } },
        { title: { $regex: search, $options: "i" } },
        { courtName: { $regex: search, $options: "i" } },
      ];
    }

    // "mine=true" -> sirf logged-in lawyer ke apne cases dikhao
    // (matched by email against the Lawyer collection)
    if (mine === "true") {
      const myLawyerProfile = await Lawyer.findOne({ email: req.user.email });
      if (!myLawyerProfile) {
        return res.json([]);
      }
      query.lawyer = myLawyerProfile._id;
    }

    const cases = await Case.find(query)
      .populate("client", "name phone email")
      .populate("lawyer", "name specialization phone")
      .sort({ createdAt: -1 });

    res.json(cases);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single case
// @route   GET /api/cases/:id
// @access  Private
const getCaseById = async (req, res, next) => {
  try {
    const caseItem = await Case.findById(req.params.id)
      .populate("client", "name phone email address")
      .populate("lawyer", "name specialization phone email");

    if (!caseItem) {
      return res.status(404).json({ message: "Case not found" });
    }

    const hearings = await Hearing.find({ case: caseItem._id }).sort({
      hearingDate: 1,
    });

    res.json({ ...caseItem.toObject(), hearings });
  } catch (error) {
    next(error);
  }
};

// @desc    Create case
// @route   POST /api/cases
// @access  Private
const createCase = async (req, res, next) => {
  try {
    const caseItem = await Case.create(req.body);
    const populated = await caseItem.populate([
      { path: "client", select: "name phone email" },
      { path: "lawyer", select: "name specialization phone" },
    ]);
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Update case
// @route   PUT /api/cases/:id
// @access  Private
const updateCase = async (req, res, next) => {
  try {
    const caseItem = await Case.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate([
      { path: "client", select: "name phone email" },
      { path: "lawyer", select: "name specialization phone" },
    ]);

    if (!caseItem) {
      return res.status(404).json({ message: "Case not found" });
    }

    res.json(caseItem);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete case
// @route   DELETE /api/cases/:id
// @access  Private
const deleteCase = async (req, res, next) => {
  try {
    const caseItem = await Case.findById(req.params.id);
    if (!caseItem) {
      return res.status(404).json({ message: "Case not found" });
    }

    await Hearing.deleteMany({ case: caseItem._id });
    await caseItem.deleteOne();

    res.json({ message: "Case removed successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Add document to case
// @route   POST /api/cases/:id/documents
// @access  Private
const addDocument = async (req, res, next) => {
  try {
    const caseItem = await Case.findById(req.params.id);
    if (!caseItem) {
      return res.status(404).json({ message: "Case not found" });
    }

    const { documentName, description } = req.body;
    caseItem.documents.push({ documentName, description });
    await caseItem.save();

    res.status(201).json(caseItem);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete document from case
// @route   DELETE /api/cases/:id/documents/:docId
// @access  Private
const deleteDocument = async (req, res, next) => {
  try {
    const caseItem = await Case.findById(req.params.id);
    if (!caseItem) {
      return res.status(404).json({ message: "Case not found" });
    }

    caseItem.documents = caseItem.documents.filter(
      (doc) => doc._id.toString() !== req.params.docId
    );
    await caseItem.save();

    res.json(caseItem);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCases,
  getCaseById,
  createCase,
  updateCase,
  deleteCase,
  addDocument,
  deleteDocument,
};
