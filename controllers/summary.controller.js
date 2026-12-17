const mongoose = require("mongoose");
const transactionModel = require("../models/transaction.model");

const getSummary = async (req, res) => {
  const { from, to } = req.query;
  const user = req.user;
  let startDate = 0;
  let endDate = 0;
  if (from) {
    startDate = new Date(from);
    if (Number.isNaN(startDate.getTime())) {
      return res.status(400).json({ error: 'Invalid "from" date' });
    }
  }
  if (to) {
    endDate = new Date(to);
    if (Number.isNaN(endDate.getTime())) {
      return res.status(400).json({ error: 'Invalid "to" date' });
    }
  }
  if (endDate < startDate) {
    return res.status(400).json({ error: "End date cant be before start" });
  }
  try {
    const result = await transactionModel.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(user.id),
          date: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]);
    const { total: totalExpense } = result.find(
      (item) => item._id === "expense",
    );
    const { total: totalIncome } = result.find((item) => item._id === "income");
    const balance = totalIncome - totalExpense;
    res.json({
      totalIncome: totalIncome,
      totalExpense: totalExpense,
      balance: balance,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = { getSummary };
