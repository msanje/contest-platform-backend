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
    JSON.stringify(options),
    correctOptionIndex,
    points,
  ]);
}

export async function getMcqQuestionsWithContestId(contestId: string) {
  const query = `SELECT id, contest_id, question_text, options, correct_option_index, points from mcq_questions WHERE contest_id = ($1);`;

  const result = await pool.query(query, [contestId]);

  if (!result.rows) {
    return null;
  }

  return result.rows.map((row) => ({
    id: row.id,
    contestId: row.contest_id,
    questionText: row?.question_text,
    options: row?.options,
    correctOptionIndex: row?.correct_option_index,
    points: row?.points,
  }));
}

export async function getMcqQuestionWithQuestionId(questionId: string) {
  const query = `SELECT id, contest_id, question_text, options, correct_option_index, points from mcq_questions WHERE id = ($1);`;

  const result = await pool.query(query, [questionId]);

  if (!result.rows[0]) {
    return null;
  }

  const row = result.rows[0];

  return {
    id: row.id,
    contestId: row?.contest_id,
    questionText: row?.question_text,
    options: row?.options,
    correctOptionIndex: row?.correct_option_index,
    points: row?.points,
  };
}

export function createMcqSubmission(
  userId: string,
  questionId: string,
  isCorrect: boolean,
  pointsEarned: number,
) {
  const query = `INSERT INTO mcq_submissions (user_id, question_id, is_correct, points_earned) VALUES ($1, $2, $3, $4) RETURNING *;`;

  return pool.query<{
    id: string;
    userId: string;
    questionId: string;
    isCorrect: Record<string, string>;
    pointsEarned: number;
  }>(query, [userId, questionId, isCorrect, pointsEarned]);
}

export async function getMcqSubmission(userId: string, questionId: string) {
  const query = `SELECT id, user_id, question_id, is_correct, points_earned, submited_at from mcq_submissions WHERE user_id = ($1) AND question_id = $2 LIMIT 1;`;

  const result = await pool.query(query, [userId, questionId]);
  if (!result.rows[0]) {
    return null;
  }

  const row = result.rows[0];

  return {
    id: row.id,
    userId: row.user_id,
    questionId: row.question_id,
    isCorrect: row.is_correct,
    pointsEarned: row.points_earned,
    submittedAt: row.submited_at,
  };
}

// Q: What's the best way to get all the mcq submissions
export async function getMcqSubmissions(userId: string) {
  const query = `SELECT id, user_id, question_id, is_correct, points_earned, submited_at from mcq_submissions WHERE user_id = ($1);`;

  const result = await pool.query(query, [userId]);

  if (!result.rows[0]) {
    return null;
  }

  return result.rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    questionId: row.question_id,
    isCorrect: row.is_correct,
    pointsEarned: row.points_earned,
    submittedAt: row.submited_at,
  }));
}
