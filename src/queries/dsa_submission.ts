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

export const getDsaSubmissionsWithUserId = async (userId: string) => {
  const query = `SELECT id, user_id, problem_id, code, language, status, points_earned, test_cases_passed, total_test_cases, execution_time, submited_at FROM dsa_submissions WHERE user_id = ($1);`;

  const result = await pool.query(query, [userId]);

  if (!result.rows) {
    return null;
  }

  return result.rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    problemId: row.problem_id,
    code: row.code,
    language: row.language,
    status: row.status,
    pointsEarned: row.points_earned,
    testCasesPassed: row.test_cases_passed,
    totalTestCases: row.totalTestCases,
    executionTime: row.execution_time,
    submittedAt: row.submited_at,
  }));
};
