import express from "express";
import "dotenv/config";
import authRouter from "./routes/auth";
import contestRouter from "./routes/contests";

const app = express();
const PORT = 3000;

app.use(express.json());

app.use("/api/auth", authRouter);

app.use("/api/contests", contestRouter);

app.listen(PORT, () => {
  console.log("Server listening on port 3000");
});
