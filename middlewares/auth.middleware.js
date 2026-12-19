const jwt = require("jsonwebtoken");
const { UnauthorizedError } = require("../utils/error");

const isUserAuthenticated = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new UnauthorizedError("Unauthenticated user");
  }
  const token = header.split(" ")[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET_KEY);
  } catch {
    throw new UnauthorizedError("Invalid or expired token");
  }
  next();
};

module.exports = { isUserAuthenticated };
