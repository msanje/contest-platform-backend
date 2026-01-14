import express from "express";
import { createUser, getUserByEmail } from "./queries/user";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import "dotenv/config";
import { createContest } from "./queries/contests";
import { middleware } from "./middleware/auth";

const app = express();
const PORT = 3000;
const saltRounds = 10;
const secret = process.env.SECRET;

app.use(express.json());
app.use(middleware);

app.post("/api/contests", async (req, res) => {
  const body = req.body;
  const { title, description, startTime, endTime } = body;
  const { userId, role } = req.user;

  console.log("userId: ", userId);
  console.log("role: ", role);

  if (!userId) {
    return res.status(401).json({
      success: false,
      data: null,
      error: "UNAUTHORIZED",
    });
  }

  if (role !== "creator") {
    return res.status(403).json({
      success: false,
      data: null,
      error: "FORBIDDEN",
    });
  }

  try {
    const result = await createContest({
      title,
      description,
      creatorId: userId,
      startTime,
      endTime,
    });
    const contest = result.rows[0];

    return res.status(201).json({
      success: true,
      data: {
        id: contest.id,
        title: contest.title,
        description: contest.desription,
        creatorId: contest.creatorId,
        startTime: contest.startTime,
        endTime: contest.endTime,
      },
      error: null,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }
});

app.get("/api/contests/:contestId", async (req, res) => {});

app.listen(PORT, () => {
  console.log("Server listening on port 3000");
});
