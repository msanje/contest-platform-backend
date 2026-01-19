import express from "express";
import {
  createContest,
  getContestByContestId,
  getContestByCreatorId,
} from "../queries/contests";
import { middleware } from "../middleware/auth";
import {
  createMcqQuestions,
  getMcqQuestionsWithContestId,
  updateMcqQuestionsWithContestId,
} from "../queries/mcqs";
import { createDSAProblems } from "../queries/dsaProblems";
import { createTestCase } from "../queries/test_cases";

const contestRouter = express.Router();

contestRouter.use(middleware);

// NO: 3
// Create a new contest
contestRouter.post("/", async (req, res) => {
  const body = req.body;
  const { title, description, startTime, endTime } = body;
  const { userId, role } = req.user;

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

// NO: 4
// Get contest details with all MCQs and DSA problems
contestRouter.get("/:contestId", async (req, res) => {
  const { userId, role } = req.user;

  try {
    const result = await getContestByCreatorId(userId);
    const contest = result.rows[0];

    return res.status(200).json({});
  } catch (error) {}
});

// NO: 5
// Add MCQ question to a contest
contestRouter.post("/:contestId/mcq", async (req, res) => {
  const { userId, role } = req.user;
  const body = req.body;
  const { questionText, options, correctIndex, points } = body;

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

  let contest:
    | {
        id: string;
        title: string;
        description: string;
        creatorId: string;
        startTime: string;
        endTime: string;
      }
    | undefined = undefined;

  try {
    // TODO: get contest
    // VERIFY: Whether we should do this outside a try/catch
    const result = await getContestByCreatorId(userId);
    contest = result.rows[0];
  } catch (error) {
    return res.status(404).json({
      success: false,
      data: null,
      error: "CONTEST_NOT_FOUND",
    });
  }

  try {
    const result = await createMcqQuestions(
      contest?.id!,
      questionText,
      options,
      correctIndex,
      points,
    );
    const mcq = result.rows[0];

    return res.status(201).json({
      success: true,
      data: {
        id: mcq?.id,
        contestId: mcq?.contestId,
      },
      error: null,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }
});

// NO: 6
// Submit answer for an MCQ question
contestRouter.post("/:contestId/mcq/questionId/submit", async (req, res) => {
  const { userId, role } = req.user;
  const body = req.body;
  const { selectedOptionIndex } = body;
  const { contestId } = req.params;

  // NOTE:
  // We have the answer as correct option index
  // userId of the contestee
  // role as contestee

  // Q: What do we want to be able to submit an answer to an mcq question
  // right now it only needs the correct_option_index to be set.
  // We can get the mcq_question with the contestId
  // But we don't have access to the contest id
  // How to get the contest id ?
  // That is the QUESTION
  // We get the contestId from the params

  if (!userId) {
    return res.status(401).json({
      success: false,
      data: null,
      error: "UNAUTHORIZED",
    });
  }

  if (role !== "contestee") {
    return res.status(403).json({
      success: false,
      data: null,
      error: "FORBIDDEN",
    });
  }

  let contest:
    | {
        id: string;
        title: string;
        description: string;
        creatorId: string;
        startTime: string;
        endTime: string;
      }
    | undefined = undefined;

  let mcq_question:
    | {
        id: string;
        contestId: string;
        questionText: string;
        options: Record<string, string>;
        correctOptionIndex: number;
        points: number;
      }
    | undefined = undefined;

  const now = new Date().toISOString();

  try {
    contest = await getContestByContestId(contestId);

    if (contest?.startTime! < now) {
      return res.status(400).json({
        success: false,
        data: null,
        error: "CONTEST_NOT_ACTIVE",
      });
    }
  } catch (error) {
    return res.status(400).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }

  try {
    const result = await getMcqQuestionsWithContestId(contestId);
    mcq_question = result.rows[0];

    if (mcq_question?.correctOptionIndex !== null) {
      return res.status(400).json({
        success: false,
        data: null,
        error: "ALREADY_SUBMITTED",
      });
    } else {
      const result = await updateMcqQuestionsWithContestId(
        contestId,
        selectedOptionIndex,
      );

      const updatedMcqQuestion = result.rows[0];

      if (updatedMcqQuestion) {
        return res.status(200).json({
          success: true,
          data: {
            isCorrect: true,
            pointsEarned: 1,
          },
          error: null,
        });
      } else {
        return res.status(400).json({
          success: false,
          data: null,
          error: "INVALID_REQUEST",
        });
      }
    }
  } catch (error) {
    return res.status(400).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }
});

// NO: 7
// Add DSA problem to a contest
// This is where testCase is also getting created
// Create DSA Problem and testCase
// WORKS:
contestRouter.post("/:contestId/dsa", async (req, res) => {
  const { userId, role } = req.user;
  const { contestId } = req.params;
  const body = req.body;
  const {
    title,
    description,
    tags,
    points,
    timeLimit,
    memoryLimit,
    testCases,
  } = body;

  if (!userId) {
    return res.status(401).json({
      success: false,
      data: null,
      error: "UNAUTHORIZED",
    });
  }

  if (role !== "creator") {
    return res.status(401).json({
      success: false,
      data: null,
      error: "FORBIDDEN",
    });
  }

  let contest: Contest;

  // NOTE: Get Contest
  try {
    contest = await getContestByContestId(contestId);

    if (!contest) {
      return res.status(404).json({
        success: false,
        data: null,
        error: "CONTEST_NOT_FOUND",
      });
    }
  } catch (error) {
    console.log("two one");
    return res.status(400).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }

  let dsaProblem: DsaProblem;

  // ATHERE:
  // NOTE: Create DSA Problem
  try {
    const result = await createDSAProblems(
      contestId,
      title,
      description,
      JSON.stringify(tags),
      points,
      timeLimit,
      memoryLimit,
    );

    dsaProblem = result.rows[0];

    for (const testCase of testCases) {
      await createTestCase(
        dsaProblem?.id!,
        testCase.input,
        testCase.expectedOutput,
        testCase.isHidden,
      );
    }

    return res.status(201).json({
      success: true,
      data: {
        id: dsaProblem?.id,
        contestId: contest?.id,
      },
      error: null,
    });
  } catch (error) {
    console.log("two two");
    console.log("error: ", error);
    return res.status(400).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }
});

// NO: 10
// TODO:
contestRouter.get("/:contestId/leaderboard", async (req, res) => {
  const { userId, role } = req.user;
  const { contestId } = req.params;

  if (!userId) {
    return res.status(401).json({
      success: false,
      data: null,
      error: "UNAUTHORIZED",
    });
  }

  try {
    // VERIFY: Do we want this
    const contest = await getContestByContestId(contestId);

    // TODO:
    return res.status(200).json({
      success: true,
      data: [
        {
          userId: 2,
          name: "Simran",
          totalPoints: 250,
          rank: 1,
        },
        {
          userId: 3,
          name: "Anmo",
          totalPoints: 180,
          rank: 2,
        },
        {
          userId: 4,
          name: "Rahul Gujjar",
          totalPoints: 180,
          rank: 2,
        },
      ],
      error: null,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      data: null,
      error: "CONTEST_NOT_FOUND",
    });
  }
});

export default contestRouter;
