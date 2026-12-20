const {
  isTypeValid,
  isCategoryValid,
  isAmountValid,
  isDateValid,
} = require("../utils/validate");
const transaction = require("../models/transaction.model");
const { ValidationError, NotFoundError } = require("../utils/error");

const create = async (userid, data) => {
  const { type, category, amount, date } = data;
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
    user: userid,
  });

  return transact;
};

const list = async (userid) => {
  const tx = await transaction
    .find({ user: userid })
    .sort({ date: -1, _id: -1 });
  return tx;
};

const getById = async (userid, id) => {
  const tx = await transaction.findOne({
    _id: id,
    user: userid,
  });
  if (!tx) {
    throw new NotFoundError("Transaction not found");
  }
  return tx;
};

const update = async (userid, id, body) => {
  const update = {};
  const allowedFields = ["type", "category", "amount", "date"];
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      update[field] = body[field];
    }
  }

  const tx = await transaction.findOneAndUpdate(
    { _id: id, user: userid },
    { $set: update },
    { returnDocument: "after", runValidators: true },
  );
  if (!tx) {
    throw new NotFoundError("Transaction not found");
  }
  return tx;
};

const remove = async (userid, id) => {
  const tx = await transaction.findOneAndDelete({
    _id: id,
    user: userid,
  });
  if (!tx) {
    throw new NotFoundError("Transaction not found");
  }
};
module.exports = { create, list, getById, update, remove };
