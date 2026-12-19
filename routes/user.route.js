const express = require("express");

const {
  signupController,
  loginController,
} = require("../controllers/user.controller");

const {
  loginLimit,
  signupLimit,
} = require("../middlewares/ratelimit.middleware");

const { isUserAuthenticated } = require("../middlewares/auth.middleware");
const router = express.Router();

router.post("/", signupLimit, signupController);
router.post("/login", loginLimit, loginController);

module.exports = router;
