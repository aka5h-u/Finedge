const express = require("express");
const { getSummary } = require("../controllers/summary.controller");
const { isUserAuthenticated } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", isUserAuthenticated, getSummary);

module.exports = router;
