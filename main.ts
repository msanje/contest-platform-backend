import express from "express";
import { createUser, getUserByEmail } from "./user";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import "dotenv/config";

const app = express();
const PORT = 3000;
const saltRounds = 10;
const secret = process.env.SECRET;

app.use(express.json());

app.post("/api/auth/signup", async (req, res) => {
  const body = req.body;
  const { name, email, password, role } = body;

  const hash_password = bcrypt.hashSync(
    password,
    bcrypt.genSaltSync(saltRounds),
  );

  try {
    const result = await createUser(name, email, hash_password, role);
    const user = result.rows[0];

    return res.status(201).json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      error: null,
    });
  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        data: null,
        error: "EMAIL_ALREADY_EXISTS",
      });
    }
    return res.status(400).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const body = req.body;
  const { email, password } = body;

  let user;

  try {
    const result = await getUserByEmail(email);
    user = result.rows[0];
  } catch (error) {
    return res.status(401).json({
      success: false,
      data: null,
      error: "INVALID_CREDENTIALS",
    });
  }

  if (user === undefined) {
    return res.status(401).json({
      success: false,
      data: null,
      error: "INVALID_CREDENTIALS",
    });
  }

  if (!secret) {
    throw new Error("Secret missing");
  }

  const JWT_TOKEN = jwt.sign(
    {
      userId: user.id.toString(),
      role: user.role,
    },
    secret,
  );

  try {
    const password_result = bcrypt.compareSync(password, user.password);

    if (password_result) {
      return res.status(200).json({
        success: true,
        data: {
          token: JWT_TOKEN,
        },
        error: null,
      });
    }
  } catch (error) {
    return res.status(200).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }
});

app.listen(PORT, () => {
  console.log("Server listening on port 3000");
});
