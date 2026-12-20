const transactionService = require("../services/transaction.service");

const createTransaction = async (req, res) => {
  const userid = req.user.id;
  const tx = await transactionService.create(userid, req.body);

  res.status(201).json({
    id: tx._id,
    type: tx.type,
    category: tx.category,
    amount: tx.amount,
    date: tx.date,
    message: "Transaction created successfully",
  });
};

const getAllTransactions = async (req, res) => {
  const tx = await transactionService.list(req.user.id);
  res.json(tx);
};

const getTransaction = async (req, res) => {
  const tx = await transactionService.getById(req.user.id, req.params.id);
  res.json(tx);
};

const updateTransaction = async (req, res) => {
  const tx = await transactionService.update(
    req.user.id,
    req.params.id,
    req.body,
  );
  res.json(tx);
};

const deleteTransaction = async (req, res) => {
  await transactionService.remove(req.user.id, req.params.id);
  res.status(204).end();
};

module.exports = {
  createTransaction,
  getAllTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction,
};
