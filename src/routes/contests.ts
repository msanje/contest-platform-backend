import express from "express";
import { createContest } from "../queries/contests";
import { middleware } from "../middleware/auth";

const contestRouter = express.Router();

contestRouter.use(middleware);

contestRouter.post("/", async (req, res) => {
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

    console.log("contest: ", contest);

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
    console.log("error: ", error);

    return res.status(400).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }
});

contestRouter.get("/:contestId", async (req, res) => {});

export default contestRouter;
