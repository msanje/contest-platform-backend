import express from "express";
import "dotenv/config";
import authRouter from "./routes/auth";
import contestRouter from "./routes/contests";
import problemsRouter from "./routes/problems";

const app = express();
const PORT = 3000;

app.use(express.json());

// 2
app.use("/api/auth", authRouter);

// 6
app.use("/api/contests", contestRouter);

// 2
app.use("/api/problems", problemsRouter);

app.listen(PORT, () => {
  console.log("Server listening on port 3000");
});
