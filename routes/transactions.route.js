const express = require("express");
const { isUserAuthenticated } = require("../middlewares/auth.middleware");
const {
  createTransaction,
  getAllTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction,
} = require("../controllers/transactions.controller");
const router = express.Router();

router.post("/", isUserAuthenticated, createTransaction);
router.get("/", isUserAuthenticated, getAllTransactions);
router.get("/:id", isUserAuthenticated, getTransaction);
router.patch("/:id", isUserAuthenticated, updateTransaction);
router.delete("/:id", isUserAuthenticated, deleteTransaction);

module.exports = router;
