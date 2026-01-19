import { pool } from "../db";

export function createContest({
  title,
  description,
  creatorId,
  startTime,
  endTime,
}: {
  title: string;
  description: string;
  creatorId: string;
  startTime: string;
  endTime: string;
}) {
  const query = `INSERT INTO contests (title, description, creator_id, start_time, end_time) VALUES ($1, $2, $3, $4, $5) RETURNING *;`;

  return pool.query(query, [title, description, creatorId, startTime, endTime]);
}

// VERIFY: Do we need this ?
export function getContestByTitle(title: string) {
  const query = `SELECT id, title, description, start_time, end_time FROM contests WHERE title = ($1) LIMIT 1;`;

  return pool.query<{
    id: string;
    title: string;
    description: string;
    startTime: string;
    endTime: string;
  }>(query, [title]);
}

export function getContestByCreatorId(creatorId: string) {
  const query = `SELECT id, title, description, creator_id, start_time, end_time FROM contests WHERE creator_id = ($1) LIMIT 1;`;

  return pool.query<{
    id: string;
    title: string;
    description: string;
    creatorId: string;
    startTime: string;
    endTime: string;
  }>(query, [creatorId]);
}

export async function getContestByContestId(contestId: string) {
  const query = `SELECT id, title, description, creator_id, start_time, end_time FROM contests WHERE id = ($1) LIMIT 1;`;

  const result = await pool.query(query, [contestId]);

  if (!result.rows[0]) {
    return null;
  }

  const final_result = result.rows[0];

  return {
    id: final_result.id,
    title: final_result.title,
    description: final_result.description,
    creatorId: final_result.creator_id,
    startTime: final_result.start_time,
    endTime: final_result.end_time,
  };
}

// TODO:
export function updateContestByContestId(contestId: string) {
  // const query = `UPDATE contests SET correct_option_index = $2 WHERE contest_id = ($1) LIMIT 1;`;
  //
  // return pool.query<{
  //   id: string;
  //   contestId: string;
  //   questionText: string;
  //   options: Record<string, string>;
  //   correctOptionIndex: number;
  //   points: number;
  // }>(query, [contestId, correctOptionIndex]);
}

// VERIFY : Whether this works
export async function isContestActive(contestId: string) {
  const contest = await getContestByContestId(contestId);

  if (!contest) {
    return null;
  }

  const now_epoch = new Date().getTime();
  const end_epoch = new Date(contest.endTime).getTime();

  if (!contest) {
    return false;
  }

  if (now_epoch > end_epoch) {
    return false;
  } else {
    return true;
  }
}
