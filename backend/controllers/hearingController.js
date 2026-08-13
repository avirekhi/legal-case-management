const Hearing = require("../models/Hearing");

// @desc    Get all hearings (supports ?upcoming=true and ?caseId=)
// @route   GET /api/hearings
// @access  Private
const getHearings = async (req, res, next) => {
  try {
    const { upcoming, caseId, status } = req.query;
    let query = {};

    if (caseId) {
      query.case = caseId;
    }

    if (status) {
      query.status = status;
    }

    if (upcoming === "true") {
      query.hearingDate = { $gte: new Date(new Date().setHours(0, 0, 0, 0)) };
      query.status = "Scheduled";
    }

    const hearings = await Hearing.find(query)
      .populate({
        path: "case",
        select: "caseNumber title status client lawyer",
        populate: [
          { path: "client", select: "name" },
          { path: "lawyer", select: "name" },
        ],
      })
      .sort({ hearingDate: 1 });

    res.json(hearings);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single hearing
// @route   GET /api/hearings/:id
// @access  Private
const getHearingById = async (req, res, next) => {
  try {
    const hearing = await Hearing.findById(req.params.id).populate({
      path: "case",
      select: "caseNumber title client lawyer",
      populate: [
        { path: "client", select: "name" },
        { path: "lawyer", select: "name" },
      ],
    });

    if (!hearing) {
      return res.status(404).json({ message: "Hearing not found" });
    }

    res.json(hearing);
  } catch (error) {
    next(error);
  }
};

// @desc    Schedule new hearing
// @route   POST /api/hearings
// @access  Private
const createHearing = async (req, res, next) => {
  try {
    const hearing = await Hearing.create(req.body);
    const populated = await hearing.populate({
      path: "case",
      select: "caseNumber title",
    });
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Update hearing
// @route   PUT /api/hearings/:id
// @access  Private
const updateHearing = async (req, res, next) => {
  try {
    const hearing = await Hearing.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate({ path: "case", select: "caseNumber title" });

    if (!hearing) {
      return res.status(404).json({ message: "Hearing not found" });
    }

    res.json(hearing);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete hearing
// @route   DELETE /api/hearings/:id
// @access  Private
const deleteHearing = async (req, res, next) => {
  try {
    const hearing = await Hearing.findById(req.params.id);
    if (!hearing) {
      return res.status(404).json({ message: "Hearing not found" });
    }

    await hearing.deleteOne();
    res.json({ message: "Hearing removed successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHearings,
  getHearingById,
  createHearing,
  updateHearing,
  deleteHearing,
};
