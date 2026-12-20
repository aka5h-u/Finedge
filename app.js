require("dotenv").config();
const express = require("express");
const { connectToDB } = require("./utils/db");
const usersRoute = require("./routes/user.route");
const transactionRoute = require("./routes/transactions.route");
const summaryRoute = require("./routes/summary.route");
const { logger } = require("./middlewares/logger.middleware");
const cors = require("cors");
const { globalLimit } = require("./middlewares/ratelimit.middleware");
const { errorHandler } = require("./middlewares/error.middleware");
const { NotFoundError } = require("./utils/error");
const app = express();

app.use(logger);
app.use(
  cors({
    origin: [process.env.CORS_ORIGIN],
  }),
);

app.use(globalLimit);
app.use(express.json());
app.use((req, res, next) => {
  req.body ??= {};
  next();
});
app.get("/health", (req, res) => {
  res.json({ message: "Server is ok" });
});

app.use("/users", usersRoute);
app.use("/transactions", transactionRoute);
app.use("/summary", summaryRoute);

// No route matched: hand a 404 to the error handler
app.use((req, res) => {
  throw new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`);
});

app.use(errorHandler);

connectToDB()
  .then(() => {
    app.listen(process.env.PORT, (err) => {
      if (err) {
        console.error("Failed to start server", err);
        return;
      }
      console.log(`Server listening on port: ${process.env.PORT}`);
    });
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
