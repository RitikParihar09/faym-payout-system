import express from "express";
const app = express();

app.use(express.json());

app.get("/",(req, res) => {
  res.json({
    success: true,
    message: "Faym Payout Management System API"
  });
});

export default app;