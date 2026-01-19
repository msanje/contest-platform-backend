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
    testCase = await getTestCaseWithProblemId(problemId);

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
    problem = await getDsaProblemsWithProblemId(problemId);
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
    testCases = await getTestCasesWithProblemId(problemId);
    // NOTE: If problems exists Test Cases have to exist as well.
    // VERIFY: Check whether we are enforcing this in the problem creation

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

    // NEXT: How to make this work ?
    let passFail = { pass: 0, fail: 0 };
    let testCasesPassed = 0;
    let completed = 0;
    let totalTestCases = testCases.length;
    let time_limit_exceeded = false;
    let runtime_error = false;

    testCases.map((testCase) => {
      let stdout = "";
      let stderr = "";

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
        stdout += data.toString();
      });

      child.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      child.on("close", (code) => {
        if (code !== 0) {
          runtime_error = true;
        } else {
          const output = stdout.trim();
          if (output === testCase?.expectedOutput) {
            passFail.pass++;
          } else {
            passFail.fail++;
          }
        }

        completed++;

        if (completed === totalTestCases) {
          finish();
        }
      });
    });

    async function finish() {
      const problem = await getDsaProblemsWithProblemId(problemId);

      // TODO:
      const pointsEarned = Math.floor(
        (testCasesPassed / totalTestCases) * problem.points,
      );

      if (passFail.pass === testCases.length) {
        // All test cases passed
        return res.status(201).json({
          success: true,
          data: {
            status: "accepted",
            pointsEarned: pointsEarned,
            testCasesPassed: passFail.pass,
            totalTestCases: testCases.length,
          },
          error: null,
        });
      } else if (passFail.pass > 0) {
        return res.status(201).json({
          success: true,
          data: {
            status: "wrong_answer",
            pointsEarned: pointsEarned,
            testCasesPassed: passFail.pass,
            totalTestCases: testCases.length,
          },
          error: null,
        });
      }

      if (runtime_error) {
        return res.status(200).json({
          success: true,
          data: {
            status: "runtime_error",
            pointsEarned: pointsEarned,
            testCasesPassed: passFail.pass,
            totalTestCases: testCases.length,
          },
          error: null,
        });
      }

      if (time_limit_exceeded) {
        return res.status(200).json({
          success: true,
          data: {
            status: "time_limit_exceeded",
            pointsEarned: pointsEarned,
            testCasesPassed: passFail.pass,
            totalTestCases: testCases.length,
          },
          error: null,
        });
      }
    }
  } catch (error) {
    return res.status(404).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }
});

// INCOMPLETE: What's the right place for this to exist in ?
// TODO:
//     user_id UUID NOT NULL REFERENCES users(id),
//     problem_id UUID NOT NULL REFERENCES dsa_problems(id),
//     code TEXT NOT NULL,
//     language VARCHAR(50),
//     status VARCHAR(50),
//     points_earned INT NOT NULL DEFAULT 0,
//     test_cases_passed INT NOT NULL DEFAULT 0,
//     total_test_cases INT NOT NULL DEFAULT 0,
//     execution_time INT,
//     submited_at TIMESTAMPTZ NOT NULL DEFAULT now()
// these are what this takes so need to make this request after submission pass or fail
// try {
//   const result = await submitSolutionToProblem(
//     userId,
//     problemId,
//     code,
//     language,
//   );
//   const dsaSubmission = result.rows[0];
//
//   if (dsaSubmission) {
//   }
// } catch (error) {
//   console.log("hi here");
//   console.log("error: ", error);
//
//   return res.status(404).json({
//     success: false,
//     data: null,
//     error: "INVALID_REQUEST",
//   });
// }

export default problemsRouter;
