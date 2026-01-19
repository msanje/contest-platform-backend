import { pool } from "../db";

export const submitSolutionToProblem = (
  userId: string,
  problemId: string,
  code: string,
  language: string,
  status: Status,
  pointsEarned: number,
  testCasesPassed: number,
  totalTestCases: number,
  executionTime: number,
) => {
  const query = `INSERT INTO dsa_submissions (user_id, problem_id, code, language, status, points_earned, test_cases_passed, total_test_cases, execution_time) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *;`;

  return pool.query<{
    id: string;
    userId: string;
    problemId: string;
    code: string;
    language: string;
    status: string;
    pointsEarned: string;
    testCasesPassed: number;
    totalTestCases: number;
    executionTime: number;
  }>(query, [
    userId,
    problemId,
    code,
    language,
    status,
    pointsEarned,
    testCasesPassed,
    totalTestCases,
    executionTime,
  ]);
};
