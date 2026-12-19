const mongoose = require("mongoose");
const transactionModel = require("../models/transaction.model");
const { ValidationError } = require("../utils/error");

const getSummary = async (req, res) => {
  const { from, to } = req.query;
  const user = req.user;
  let startDate = 0;
  let endDate = 0;
  if (from) {
    startDate = new Date(from);
    if (Number.isNaN(startDate.getTime())) {
      throw new ValidationError('Invalid "from" date');
    }
  }
  if (to) {
    endDate = new Date(to);
    if (Number.isNaN(endDate.getTime())) {
      throw new ValidationError('Invalid "to" date');
    }
  }
  if (endDate < startDate) {
    throw new ValidationError("End date cant be before start");
  }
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
};

module.exports = { getSummary };
