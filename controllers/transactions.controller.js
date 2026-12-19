const {
  isTypeValid,
  isCategoryValid,
  isAmountValid,
  isDateValid,
} = require("../utils/validate");
const transaction = require("../models/transaction.model");
const { ValidationError, NotFoundError } = require("../utils/error");

const createTransaction = async (req, res) => {
  const { type, category, amount, date } = req.body;
  if (!isTypeValid(type)) {
    throw new ValidationError("Invalid type");
  }
  if (!isCategoryValid(category)) {
    throw new ValidationError("Invalid category");
  }
  if (!isAmountValid(amount)) {
    throw new ValidationError("Invalid amount");
  }
  if (date !== undefined && !isDateValid(date)) {
    throw new ValidationError("Invalid date");
  }

  const transact = await transaction.create({
    type,
    category,
    amount,
    date,
    user: req.user.id,
  });

  res.status(201).json({
    id: transact._id,
    type: transact.type,
    category: transact.category,
    amount: transact.amount,
    date: transact.date,
    message: "Transaction created successfully",
  });
};

const getAllTransactions = async (req, res) => {
  // find() returns [] when nothing matches, never null: an empty list is a valid 200
  const tx = await transaction
    .find({ user: req.user.id })
    .sort({ date: -1, _id: -1 });
  res.json(tx);
};

const getTransaction = async (req, res) => {
  const tx = await transaction.findOne({
    _id: req.params.id,
    user: req.user.id,
  });
  if (!tx) {
    throw new NotFoundError("Transaction not found");
  }
  res.json(tx);
};

const updateTransaction = async (req, res) => {
  const update = {};
  const allowedFields = ["type", "category", "amount", "date"];
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      update[field] = req.body[field];
    }
  }

  const tx = await transaction.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: update },
    { returnDocument: "after", runValidators: true },
  );
  if (!tx) {
    throw new NotFoundError("Transaction not found");
  }
  res.json(tx);
};

const deleteTransaction = async (req, res) => {
  const tx = await transaction.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id,
  });
  if (!tx) {
    throw new NotFoundError("Transaction not found");
  }
  // 204 means "no content": a body would be dropped, so send none
  res.status(204).end();
};

module.exports = {
  createTransaction,
  getAllTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction,
};
