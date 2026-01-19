import { pool } from "../db";

export const submitSolutionToProblem = (
  userId: string,
  problemId: string,
  code: string,
  language: string,
) => {
  const query = `CREATE dsa_submissions (user_id, problem_id, code, language) VALUES ($1, $2) RETURNING *;`;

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
  }>(query, [userId, problemId, code, language]);
};
