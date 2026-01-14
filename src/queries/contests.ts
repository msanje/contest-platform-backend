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
