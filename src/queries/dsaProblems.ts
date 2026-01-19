import { pool } from "../db";

export function createDSAProblems(
  contestId: string,
  title: string,
  description: string,
  tags: string,
  points: number,
  timeLimit: number,
  memoryLimit: number,
) {
  const query = `INSERT INTO dsa_problems (contest_id, title, description, tags, points, time_limit, memory_limit) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *;`;

  return pool.query(query, [
    contestId,
    title,
    description,
    tags,
    points,
    timeLimit,
    memoryLimit,
  ]);
}

export function getDsaProblemsWithContestId(contestId: string) {
  const query = `SELECT id, contest_id, title, description, tags, points, time_limit FROM users WHERE contest_id = ($1) LIMIT 1;`;

  return pool.query<{
    id: string;
    contestId: string;
    title: string;
    description: string;
    tags: Record<string, string>;
    points: number;
    timeLimit: number;
    memoryLimit: number;
  }>(query, [contestId]);
}

export async function getDsaProblemsWithProblemId(problemId: string) {
  const query = `SELECT id, contest_id, title, description, tags, points, time_limit, memory_limit FROM dsa_problems WHERE id = ($1) LIMIT 1;`;

  const result = await pool.query(query, [problemId]);

  const final_result = result.rows[0];

  return {
    id: final_result?.id,
    contestId: final_result?.contest_id,
    title: final_result?.title,
    description: final_result?.description,
    tags: final_result?.tags,
    points: final_result?.points,
    timeLimit: final_result?.time_limit,
    memoryLimit: final_result?.memory_limit,
  };
}
