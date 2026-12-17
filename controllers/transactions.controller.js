const {
  isTypeValid,
  isCategoryValid,
  isAmountValid,
  isDateValid,
} = require("../utils/validate");
const transaction = require("../models/transaction.model");
const createTransaction = async (req, res) => {
  const { type, category, amount, date } = req.body;
  const user = req.user;
  if (!isTypeValid(type)) {
    return res.status(400).json({ message: "Invalid type" });
  }
  if (!isCategoryValid(category)) {
    return res.status(400).json({ message: "Invalid category" });
  }
  if (!isAmountValid(amount)) {
    return res.status(400).json({ message: "Invalid amount" });
  }
  if (date) {
    if (!isDateValid(date)) {
      return res.status(400).json({ message: "Invalid date" });
    }
  }

  try {
    const transact = await transaction.create({
      type: type,
      category: category,
      amount: amount,
      user: user.id,
      date: date,
    });

    res.status(201).json({
      id: transact._id,
      type: transact.type,
      category: transact.category,
      amount: transact.amount,
      date: transact.date,
      message: "Transaction created successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllTransactions = async (req, res) => {
  const userId = req.user.id;
  try {
    const tx = await transaction
      .find({ user: userId })
      .sort({ date: -1, _id: -1 });
    res.json(tx);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
const getTransaction = async (req, res) => {
  const userId = req.user.id;
  const txId = req.params.id;
  try {
    const tx = await transaction.findOne({ _id: txId, user: userId });
    res.json(tx);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
const updateTransaction = async (req, res) => {
  const userId = req.user.id;
  const txId = req.params.id;
  const update = {};
  const allowedFields = ["type", "category", "amount", "date"];
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      update[field] = req.body[field];
    }
  }
  try {
    const tx = await transaction.findOneAndUpdate(
      { _id: txId, user: userId },
      { $set: update },
      { returnDocument: "after", runValidators: true },
    );
    res.json(tx);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteTransaction = async (req, res) => {
  const userId = req.user.id;
  const txId = req.params.id;
  try {
    const tx = await transaction.findOneAndDelete({ _id: txId, user: userId });
    res.status(204).json({ message: "Transaction deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  createTransaction,
  getAllTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction,
};
