import express from "express";
import { createUser, getUserByEmail } from "../queries/user";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { loginSchema, signupSchema } from "../types/zod.types";

const salt = 10;
const secret = process.env.SECRET;

const authRouter = express.Router();

// NO: 1
authRouter.post("/signup", async (req, res) => {
  const body = req.body;
  const parsed = signupSchema.safeParse(body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }

  const { name, email, password, role } = parsed.data;

  const hash_password = bcrypt.hashSync(password, bcrypt.genSaltSync(salt));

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
      return res.status(400).json({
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

// NO: 2
authRouter.post("/login", async (req, res) => {
  const body = req.body;
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }

  const { email, password } = parsed.data;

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
    return res.status(400).json({
      success: false,
      data: null,
      error: "INVALID_REQUEST",
    });
  }
});

export default authRouter;
