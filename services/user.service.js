const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const {
  isEmailValid,
  isNameValid,
  isPasswordValid,
} = require("../utils/validate");
const { ValidationError, UnauthorizedError } = require("../utils/error");

const SALT_ROUNDS = 8;

const signup = async ({ name, email, password }) => {
  if (!name || !email || !password) {
    throw new ValidationError("Missing fields");
  }
  if (!isNameValid(name)) {
    throw new ValidationError("Enter a valid name");
  }
  if (!isEmailValid(email)) {
    throw new ValidationError("Enter a valid email id");
  }
  if (!isPasswordValid(password)) {
    throw new ValidationError("Password must be within 8-72 characters");
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  return userModel.create({ name, email, password: hashedPassword });
};

const login = async ({ email, password }) => {
  if (!email || !password) {
    throw new ValidationError("Input fields are missing");
  }

  const user = await userModel.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new UnauthorizedError("Invalid credentials");
  }

  return jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
    expiresIn: "1d",
  });
};

module.exports = { signup, login };
