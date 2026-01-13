import express from "express";

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello from the express server");
});

app.post("/api/auth/signup", (req, res) => {
  const { name, email, password, role } = req.body;
});

app.listen(PORT, () => {
  console.log("Server listening on port 3000");
});
