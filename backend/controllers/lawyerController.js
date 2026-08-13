const Lawyer = require("../models/Lawyer");
const Case = require("../models/Case");

// @desc    Get all lawyers (supports search via ?search=)
// @route   GET /api/lawyers
// @access  Private
const getLawyers = async (req, res, next) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { specialization: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      };
    }

    const lawyers = await Lawyer.find(query).sort({ createdAt: -1 });
    res.json(lawyers);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single lawyer
// @route   GET /api/lawyers/:id
// @access  Private
const getLawyerById = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findById(req.params.id);
    if (!lawyer) {
      return res.status(404).json({ message: "Lawyer not found" });
    }
    res.json(lawyer);
  } catch (error) {
    next(error);
  }
};

// @desc    Create lawyer
// @route   POST /api/lawyers
// @access  Private
const createLawyer = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.create(req.body);
    res.status(201).json(lawyer);
  } catch (error) {
    next(error);
  }
};

// @desc    Update lawyer
// @route   PUT /api/lawyers/:id
// @access  Private
const updateLawyer = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!lawyer) {
      return res.status(404).json({ message: "Lawyer not found" });
    }
    res.json(lawyer);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete lawyer
// @route   DELETE /api/lawyers/:id
// @access  Private
const deleteLawyer = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findById(req.params.id);
    if (!lawyer) {
      return res.status(404).json({ message: "Lawyer not found" });
    }

    const linkedCases = await Case.countDocuments({ lawyer: req.params.id });
    if (linkedCases > 0) {
      return res.status(400).json({
        message: `Cannot delete lawyer. ${linkedCases} case(s) are assigned to this lawyer.`,
      });
    }

    await lawyer.deleteOne();
    res.json({ message: "Lawyer removed successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLawyers,
  getLawyerById,
  createLawyer,
  updateLawyer,
  deleteLawyer,
};
