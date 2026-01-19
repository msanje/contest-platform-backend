import { pool } from "../db";

export function createMcqQuestions(
  contestId: string,
  questionText: string,
  options: Record<string, string>,
  correctOptionIndex: number,
  points: number,
) {
  const query = `INSERT INTO mcq_questions (contest_id, question_text, options, correct_option_index, points) VALUES ($1, $2, $3, $4, $5) RETURNING *;`;

  return pool.query(query, [
    contestId,
    questionText,
    options,
    correctOptionIndex,
    points,
  ]);
}

export function getMcqQuestionsWithContestId(contestId: string) {
  const query = `SELECT id, contest_id, question_text, options, correct_option_index, points from mcq_questions WHERE contest_id = ($1) LIMIT 1;`;

  return pool.query<{
    id: string;
    contestId: string;
    questionText: string;
    options: Record<string, string>;
    correctOptionIndex: number;
    points: number;
  }>(query, [contestId]);
}

export function updateMcqQuestionsWithContestId(
  contestId: string,
  correctOptionIndex: number,
) {
  const query = `UPDATE mcq_questions SET correct_option_index = $2 WHERE contest_id = ($1) LIMIT 1;`;

  return pool.query<{
    id: string;
    contestId: string;
    questionText: string;
    options: Record<string, string>;
    correctOptionIndex: number;
    points: number;
  }>(query, [contestId, correctOptionIndex]);
}
