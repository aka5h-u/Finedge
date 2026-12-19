const bcrypt = require("bcrypt");
const SALT_ROUNDS = 8;
const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const {
  isEmailValid,
  isNameValid,
  isPasswordValid,
} = require("../utils/validate");
const { ValidationError, UnauthorizedError } = require("../utils/error");

const signupController = async (req, res) => {
  const { name, email, password } = req.body;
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
  // Duplicate email throws Mongo error 11000; the error handler turns it into 409
  const newUser = await userModel.create({
    name,
    email,
    password: hashedPassword,
  });

  res.status(201).json({
    id: newUser._id,
    name: newUser.name,
    email: newUser.email,
    message: "User created successfully",
  });
};

const loginController = async (req, res) => {
  const { email, password } = req.body;
  if (!password || !email) {
    throw new ValidationError("Input fields are missing");
  }

  const user = await userModel.findOne({ email });
  if (!user) {
    throw new UnauthorizedError("Invalid credentials");
  }
  const isPasswordCorrect = await bcrypt.compare(password, user.password);
  if (!isPasswordCorrect) {
    throw new UnauthorizedError("Invalid credentials");
  }

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
    expiresIn: "1d",
  });
  res.json({ message: "User logged in successfully", token });
};

module.exports = { signupController, loginController };
