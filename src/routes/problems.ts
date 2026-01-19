import express from "express";
import { middleware } from "../middleware/auth";
import { getDsaProblemsWithProblemId } from "../queries/dsaProblems";
import {
  getTestCasesWithProblemId,
  getTestCaseWithProblemId,
} from "../queries/test_cases";
import { submitSolutionToProblem } from "../queries/dsa_submission";
import { isContestActive } from "../queries/contests";
import { spawn } from "child_process";

const problemsRouter = express.Router();

problemsRouter.use(middleware);

// NO: 8
// Get DSA Problem details with visible test cases only
// Q: Why is the request getting stuck
problemsRouter.get("/:problemId", async (req, res) => {
  const { userId, role } = req.user;
  const { problemId } = req.params;

  if (!userId) {
    return res.status(401).json({
      success: false,
      data: null,
      error: "UNAUTHORIZED",
    });
  }

  let testCase: TestCase;

  const visibleTestCases: TestCases[] = [];

  try {
    // VERIFY: There not just one test case. How to handle this scenario right
    const result = await getTestCaseWithProblemId(problemId);
    testCase = result.rows[0];

    if (!testCase || testCase === undefined) {
      return res.status(404).json({
        success: false,
        data: null,
        error: "PROBLEM_NOT_FOUND",
      });
    }

    // TODO:
    // create visible test cases an array of object of visible testcases
    if (testCase.isHidden !== true) {
      visibleTestCases.push({
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
      });
    }
  } catch (error) {
    return res.status(404).json({
      success: false,
      data: null,
      error: "PROBLEM_NOT_FOUND",
    });
  }

  let problem: Problem;

  try {
    const problem = await getDsaProblemsWithProblemId(problemId);
    // problem = result.rows[0];

    const successResponse = {
      succcss: true,
      data: {
        id: problem?.id,
        contestId: problem?.contestId,
        title: problem?.title,
        description: problem?.description,
        tags: problem?.tags,
        points: problem?.points,
        timeLimit: problem?.timeLimit,
        memoryLimit: problem?.memoryLimit,
      },
      visibleTestCases: visibleTestCases,
      error: null,
    };

    return res.status(200).json(successResponse);
  } catch (error) {
    return res.status(404).json({
      success: false,
      data: null,
      error: "PROBLEM_NOT_FOUND",
    });
  }
});

/////////////////////////
// NO: 9 (Contestee Only)
// Submit code solution for a DSA Problem
problemsRouter.post("/:problemId/submit", async (req, res) => {
  const { userId, role } = req.user;
  const body = req.body;
  const { code, language } = body;

  const { problemId } = req.params;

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

  let contestId: string;

  let testCases: TestCase[];

  // NOTE: Getting test cases
  try {
    // WORKS: We get the test cases are array of objects
    const result = await getTestCasesWithProblemId(problemId);
    // NOTE: If problems exists Test Cases have to exist as well.
    // VERIFY: Check whether we are enforcing this in the problem creation
    testCases = result.rows;

    if (!testCases) {
      return res.status(400).json({
        success: false,
        data: null,
        error: "PROBLEM_NOT_FOUND",
      });
    }
  } catch (error) {
    return res.status(404).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }

  // NOTE: Getting the Problem
  try {
    const problem = await getDsaProblemsWithProblemId(problemId);

    if (!problem) {
      return res.status(400).json({
        success: false,
        data: null,
        error: "PROBLEM_NOT_FOUND",
      });
    }

    contestId = problem.contestId;
  } catch (error) {
    return res.status(404).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }

  // NOTE: Verifying contest is active and then running code
  // TODO:
  try {
    const contestActive = await isContestActive(contestId);

    if (!contestActive) {
      return res.status(400).json({
        success: false,
        data: null,
        error: "CONTEST_NOT_ACTIVE",
      });
    }

    let result;

    let passFail = { pass: 0, fail: 0 };

    testCases.map((testCase) => {
      const inputs = testCase?.input.split(",");
      const envs: Record<string, string> = {};

      // TODO:
      // if (inputs === undefined) {
      //   return;
      // }

      for (const line of inputs!) {
        if (!line.includes("=")) continue;

        const [key, value] = line.split("=", 2).map((s) => s.trim());
        if (!key || !value) continue;

        envs[key] = String(value);
      }

      // NEXT: Append my own code to parse the env test cases input into
      // their original form to run the give code with the inputs
      const bootstrap = `
        const ENV = {
          a: Number(process.env.a),
          b: JSON.parse(process.env.b)
        };
      `;

      const log = `console.log(sumfn(ENV.a, ENV.b));`;

      const child = spawn("node", ["-e", bootstrap + code + log], {
        env: {
          ...process.env,
          ...envs,
        },
      });

      child.stdout.on("data", (data) => {
        // NEXT: The control isn't reaching here
        console.log("hi from stdout");
        console.log(data.toString().trim());
        process.stdout.write(data);
        result = data.toString().trim();
        passFail.pass++;
      });

      child.stderr.on("data", (data) => {
        // NOTE: The control reaches here but passFail still doesn't get incremented
        console.log(data.toString().trim());
        result = data.toString().trim();
        passFail.fail++;
      });
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }

  // TODO:
  // const pointsEarned = Math.floor(
  //   (testCasesPassed / totalTestCases) * problemPoints,
  // );

  // INCOMPLETE:
  // NOTE: Submitting solution to a problem on to the DB
  // TODO:
  try {
    const result = await submitSolutionToProblem(
      userId,
      problemId,
      code,
      language,
    );
    const dsaSubmission = result.rows[0];

    const failedResponse = {
      success: true,
      data: {
        status: "wrong_answer",
        pointsEarned: 60,
        testCasesPassed: 3,
        totalTestCases: 5,
      },
      error: null,
    };
  } catch (error) {}
});

export default problemsRouter;
