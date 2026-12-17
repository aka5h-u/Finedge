const express = require("express");

const {
  signupController,
  loginController,
} = require("../controllers/user.controller");

const { isUserAuthenticated } = require("../middlewares/auth.middleware");
const router = express.Router();

router.post("/", signupController);
router.post("/login", loginController);

module.exports = router;
