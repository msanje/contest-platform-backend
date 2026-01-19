import { pool } from "../db";

export function createTestCase(
  problemId: string,
  input: string,
  expectedOutput: string,
  isHidden: boolean,
) {
  const query = `INSERT INTO test_cases (problem_id, input, expected_output, is_hidden) VALUES ($1, $2, $3, $4) RETURNING *;`;

  return pool.query(query, [problemId, input, expectedOutput, isHidden]);
}

// Q: Is this going to return one or many ?
// A: Yes. And we want a different query to get multiple
export async function getTestCasesWithProblemId(problemId: string) {
  const query = `SELECT id, problem_id, input, expected_output, is_hidden FROM test_cases WHERE problem_id = ($1);`;

  const result = await pool.query(query, [problemId]);

  if (!result.rows[0]) {
    return null;
  }

  return result.rows.map((row) => ({
    id: row.id,
    problemId: row.problem_id,
    input: row.input,
    expectedOutput: row.expected_output,
    isHidden: row.is_hidden,
  }));
}

export async function getTestCaseWithProblemId(problemId: string) {
  const query = `SELECT id, problem_id, input, expected_output, is_hidden FROM test_cases WHERE problem_id = ($1) LIMIT 1;`;

  const result = await pool.query(query, [problemId]);
  if (!result.rows[0]) {
    return null;
  }

  const row = result.rows[0];

  return {
    id: row.id,
    problemId: row.problem_id,
    input: row.input,
    expectedOutput: row.expected_output,
    isHidden: row.is_hidden,
  };
}
