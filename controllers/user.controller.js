const userService = require("../services/user.service");

const signupController = async (req, res) => {
  const newUser = await userService.signup(req.body);
  res.status(201).json({
    id: newUser._id,
    name: newUser.name,
    email: newUser.email,
    message: "User created successfully",
  });
};

const loginController = async (req, res) => {
  const token = await userService.login(req.body);
  res.json({ message: "User logged in successfully", token });
};

module.exports = { signupController, loginController };
