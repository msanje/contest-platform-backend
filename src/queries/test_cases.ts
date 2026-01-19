import { pool } from "../db";

export function createTestCase(
  problem_id: string,
  input: string,
  expectedOutput: string,
  isHidden: boolean,
) {
  const query = `INSERT INTO test_cases (problem_id, input, expected_output, is_hidden) VALUES ($1, $2, $3, $4) RETURNING *;`;

  return pool.query(query, [problem_id, input, expectedOutput, isHidden]);
}

// Q: Is this going to return one or many ?
// A: Yes. And we want a different query to get multiple
export function getTestCasesWithProblemId(problemId: string) {
  // const query = `SELECT id, problem_id, input, expected_output, is_hidden FROM test_cases WHERE problem_id = ($1) LIMIT 1;`;
  const query = `SELECT id, problem_id, input, expected_output, is_hidden FROM test_cases WHERE problem_id = ($1);`;

  return pool.query<{
    id: string;
    problem_id: string;
    input: string;
    expectedOutput: string;
    isHidden: boolean;
  }>(query, [problemId]);
}

export function getTestCaseWithProblemId(problemId: string) {
  const query = `SELECT id, problem_id, input, expected_output, is_hidden FROM test_cases WHERE problem_id = ($1) LIMIT 1;`;

  return pool.query<{
    id: string;
    problem_id: string;
    input: string;
    expectedOutput: string;
    isHidden: boolean;
  }>(query, [problemId]);
}
