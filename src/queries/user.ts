import { pool } from "../db";

export function createUser(
  name: string,
  email: string,
  password: string,
  role?: string,
) {
  const query = `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *;`;

  const finalRole = role ?? "contestee";

  return pool.query(query, [name, email, password, finalRole]);
}

export function getUserByEmail(email: string) {
  const query = `SELECT id, email, password, role FROM users WHERE email = ($1) LIMIT 1;`;

  return pool.query<{
    id: string;
    email: string;
    password: string;
    role: string;
  }>(query, [email]);
}

export async function getUsers() {
  const query = `SELECT id, name, role FROM users;`;
  const result = await pool.query<User>(query);

  return result.rows;
}
