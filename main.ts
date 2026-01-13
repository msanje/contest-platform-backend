import express from "express";
import { cretaeUser } from "./user";
import bcrypt from "bcrypt";

const app = express();
const PORT = 3000;
const saltRounds = 10;

app.use(express.json());

app.post("/api/auth/signup", async (req, res) => {
  const body = req.body;
  const { name, email, password, role } = body;

  const hash_password = bcrypt.hashSync(
    password,
    bcrypt.genSaltSync(saltRounds),
  );

  try {
    const result = await cretaeUser(name, email, hash_password, role);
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

app.listen(PORT, () => {
  console.log("Server listening on port 3000");
});
