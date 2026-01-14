import jwt from "jsonwebtoken";
import "dotenv/config";

const secret = process.env.SECRET;

// TODO: Get proper req and res types
export const middleware = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    const response = {
      success: false,
      error: "Unauthorized, token missing or invalid",
    };

    res.status(401).send(response);
    return;
  }

  if (!secret) {
    throw new Error("SECRET_KEY missing");
  }

  const token = authHeader.split(" ")[1];
  let decoded_jwt: jwt.JwtPayload;

  if (!token) {
    const response = {
      success: false,
      error: "Unauthorized, token missing or invalid",
    };

    return res.status(401).send(response);
  }

  try {
    const decoded = jwt.verify(token, secret);

    if (typeof decoded === "string") {
      throw new Error("Invalid token payload");
    }

    decoded_jwt = decoded;
  } catch (error) {
    return res.status(401).send("Invalid or expired token.");
  }

  const payload = decoded_jwt;

  if (!payload) {
    return res.status(401).send("Invalid or expired token.");
  }

  const userId = payload.userId;
  const role = payload.role;

  // return { userId, role };
  req.user = { userId, role };
  next();
};
