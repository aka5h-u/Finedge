const { summaryService } = require("../services/summary.service");
const getSummary = async (req, res) => {
  const { from, to } = req.query;
  const user = req.user;
  const summary = await summaryService(from, to, user.id);
  res.json(summary);
};

module.exports = { getSummary };
