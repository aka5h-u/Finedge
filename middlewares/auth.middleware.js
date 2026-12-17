const jwt = require("jsonwebtoken");

const isUserAuthenticated = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthenticated user" });
  }
  const token = header.split(" ")[1];
  try {
    const user = await jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.user = user;
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
  next();
};

module.exports = { isUserAuthenticated };
