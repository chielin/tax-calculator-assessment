import express from "express";
import { calculateTax } from "./tax/calculateTax";

const app = express();
app.use(express.json());

app.post("/api/tax", (req, res) => {
  const income = req.body?.income;
  if (typeof income !== "number" || !Number.isFinite(income) || income < 0) {
    res.status(400).json({ error: "Income must be a positive number" });
    return;
  }
  res.json({ income, tax: calculateTax(income) });
});

app.listen(3001, () => console.log("API running on http://localhost:3001"));