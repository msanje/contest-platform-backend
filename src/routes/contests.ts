import express from "express";
import {
  createContest,
  getContestByContestId,
  getContestByCreatorId,
} from "../queries/contests";
import { middleware } from "../middleware/auth";
import {
  createMcqQuestions,
  createMcqSubmission,
  getMcqQuestionsWithContestId,
  getMcqQuestionWithQuestionId,
  getMcqSubmission,
} from "../queries/mcqs";
import {
  createDSAProblems,
  getDsaProblemsWithContestId,
} from "../queries/dsaProblems";
import { createTestCase } from "../queries/test_cases";
import { getUsers } from "../queries/user";
import { getTotalPoints } from "../helpers/utils";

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
  const { contestId } = req.params;

  if (!userId) {
    return res.status(401).json({
      success: false,
      data: null,
      error: "UNAUTHORIZED",
    });
  }

  try {
    const contest = await getContestByContestId(contestId);

    if (!contest) {
      return res.status(404).json({
        success: false,
        data: null,
        error: "CONTEST_NOT_FOUND",
      });
    }

    const mcqs = await getMcqQuestionsWithContestId(contest?.id);
    const dsaProblems = await getDsaProblemsWithContestId(contest.id);

    if (role === "creator") {
      return res.status(200).json({
        success: true,
        data: {
          id: contest.id,
          title: contest.title,
          description: contest.description,
          startTime: contest.startTime,
          endTime: contest.endTime,
          creatorId: contest.creatorId,
          mcqs,
          dsaProblems,
        },
        error: null,
      });
    }

    const contesteeMcqs = mcqs?.map(({ correctOptionIndex, ...rest }) => rest);

    if (role === "contestee") {
      return res.status(200).json({
        success: true,
        data: {
          id: contest.id,
          title: contest.title,
          description: contest.description,
          startTime: contest.startTime,
          endTime: contest.endTime,
          creatorId: contest.creatorId,
          mcqs: contesteeMcqs,
          dsaProblems,
        },
        error: null,
      });
    }
  } catch (error) {
    return res.status(404).json({
      success: false,
      data: null,
      error: "CONTEST_NOT_FOUND",
    });
  }
});

// NO: 5
// Add MCQ question to a contest
contestRouter.post("/:contestId/mcq", async (req, res) => {
  const { userId, role } = req.user;
  const body = req.body;
  const { questionText, options, correctOptionIndex, points } = body;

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

  let contest: Contest;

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
      correctOptionIndex,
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
contestRouter.post("/:contestId/mcq/:questionId/submit", async (req, res) => {
  const { userId, role } = req.user;
  const body = req.body;
  const { selectedOptionIndex } = body;
  const { contestId, questionId } = req.params;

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

  let contest: Contest | null;

  let mcq_question: McqQuestion | null;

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
    mcq_question = await getMcqQuestionWithQuestionId(questionId);

    if (!mcq_question) {
      return res.status(400).json({
        success: false,
        data: null,
        error: "QUESTION_NOT_FOUND",
      });
    }

    const submission = await getMcqSubmission(userId, questionId);

    let isCorrect = false;
    let pointsEarned = 0;

    if (mcq_question?.correctOptionIndex === selectedOptionIndex) {
      isCorrect = true;
      pointsEarned += mcq_question?.points!;
    }

    if (submission) {
      return res.status(400).json({
        success: false,
        data: null,
        error: "ALREADY_SUBMITTED",
      });
    } else {
      const result = await createMcqSubmission(
        userId,
        questionId,
        isCorrect,
        pointsEarned,
      );

      if (result) {
        return res.status(201).json({
          success: true,
          data: {
            isCorrect: isCorrect,
            pointsEarned: pointsEarned,
          },
          error: null,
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

  let contest: Contest | null;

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
    return res.status(400).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }

  let dsaProblem: DsaProblem;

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
    const users = await getUsers();

    const arr: Arr[] = [];
    const data: Data[] = [];

    // ATHERE:
    await Promise.all(
      users.map(async (user) => {
        if (user.role === "contestee") {
          const totalPoints = await getTotalPoints(user.id, contestId);

          const obj = {
            userId: user.id,
            name: user.name,
            totalPoints: totalPoints,
          };

          arr.push(obj);
        }
      }),
    );

    arr.sort((a, b) => b.totalPoints! - a.totalPoints!);

    arr.map((ele, index) => {
      data.push({ ...ele, rank: index + 1 });
    });

    return res.status(200).json({
      success: true,
      data: data,
      // data: arr,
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
