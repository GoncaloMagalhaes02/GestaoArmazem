import { Request, Response } from "express";
import { pool } from "./config/db";
import "dotenv/config";
const express = require("express");
const cors = require("cors");
const app = express();
const PORT = process.env.PORT;

app.use(express.json());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

app.get("/health", async (req: Request, res: Response) => {
  const response = await pool.query("SELECT NOW()");
  res.json(response);
});

app.listen(PORT, () => console.log(`Server ruuning: ${PORT}`));
