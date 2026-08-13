const Case = require("../models/Case");
const Client = require("../models/Client");
const Lawyer = require("../models/Lawyer");
const Hearing = require("../models/Hearing");

// @desc    Get dashboard statistics (lawyer role ke liye apne case tak scoped)
// @route   GET /api/dashboard/stats
// @access  Private
const getStats = async (req, res, next) => {
  try {
    let lawyerFilter = {};
    let isScopedToLawyer = false;

    if (req.user.role === "lawyer") {
      const myLawyerProfile = await Lawyer.findOne({ email: req.user.email });
      if (myLawyerProfile) {
        lawyerFilter = { lawyer: myLawyerProfile._id };
        isScopedToLawyer = true;
      } else {
        return res.json({
          totalCases: 0,
          activeCases: 0,
          pendingCases: 0,
          inProgressCases: 0,
          closedCases: 0,
          totalClients: 0,
          totalLawyers: 0,
          upcomingHearings: 0,
          recentCases: [],
          nextHearings: [],
          isScopedToLawyer: true,
          noLawyerProfileFound: true,
        });
      }
    }

    const [
      totalCases,
      pendingCases,
      inProgressCases,
      closedCases,
      totalClients,
      totalLawyers,
    ] = await Promise.all([
      Case.countDocuments(lawyerFilter),
      Case.countDocuments({ ...lawyerFilter, status: "Pending" }),
      Case.countDocuments({ ...lawyerFilter, status: "In Progress" }),
      Case.countDocuments({ ...lawyerFilter, status: "Closed" }),
      Client.countDocuments(),
      Lawyer.countDocuments(),
    ]);

    const activeCases = pendingCases + inProgressCases;

    const recentCases = await Case.find(lawyerFilter)
      .populate("client", "name")
      .populate("lawyer", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    let myCaseIds = [];
    if (isScopedToLawyer) {
      myCaseIds = await Case.find(lawyerFilter).distinct("_id");
    }

    const hearingBaseQuery = {
      hearingDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      status: "Scheduled",
    };
    if (isScopedToLawyer) {
      hearingBaseQuery.case = { $in: myCaseIds };
    }

    const upcomingHearings = await Hearing.countDocuments(hearingBaseQuery);

    const nextHearings = await Hearing.find(hearingBaseQuery)
      .populate({ path: "case", select: "caseNumber title" })
      .sort({ hearingDate: 1 })
      .limit(5);

    res.json({
      totalCases,
      activeCases,
      pendingCases,
      inProgressCases,
      closedCases,
      totalClients,
      totalLawyers,
      upcomingHearings,
      recentCases,
      nextHearings,
      isScopedToLawyer,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats };