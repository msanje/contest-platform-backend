import { pool } from "./db";

export function cretaeUser(
  name: string,
  email: string,
  password: string,
  role?: string,
) {
  const query = `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *;`;

  const finalRole = role ?? "contestee";

  return pool.query(query, [name, email, password, finalRole]);
}
