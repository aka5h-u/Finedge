const mongoose = require("mongoose");
const transactionModel = require("../models/transaction.model");
const { ValidationError } = require("../utils/error");
const { isDateValid } = require("../utils/validate");
const { getValue, setCache } = require("./cache.service");

const parseDate = (value, name) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ValidationError(`Invalid "${name}" date`);
  }
  return date;
};

const summaryService = async (from, to, userid) => {
  const startDate = from ? parseDate(from, "from") : undefined;
  const endDate = to ? parseDate(to, "to") : undefined;

  if (endDate && isDateValid(to)) endDate.setUTCHours(23, 59, 59, 999);

  if (startDate && endDate && endDate < startDate) {
    throw new ValidationError("End date cant be before start");
  }

  const cacheKey = `summary:${userid}:${startDate?.toISOString() ?? ""}:${endDate?.toISOString() ?? ""}`;
  const cached = getValue(cacheKey);
  if (cached) return cached;

  const matchStage = { user: new mongoose.Types.ObjectId(userid) };
  if (startDate || endDate) {
    matchStage.date = {};
    if (startDate) matchStage.date.$gte = startDate;
    if (endDate) matchStage.date.$lte = endDate;
  }

  const result = await transactionModel.aggregate([
    { $match: matchStage },
    { $group: { _id: "$type", total: { $sum: "$amount" } } },
  ]);

  const totalIncome = result.find((item) => item._id === "income")?.total ?? 0;
  const totalExpense =
    result.find((item) => item._id === "expense")?.total ?? 0;
  const summary = {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
  };

  setCache(cacheKey, summary);
  return summary;
};

module.exports = { summaryService };
