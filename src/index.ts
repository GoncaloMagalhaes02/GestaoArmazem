import { Request, Response } from "express";
import { pool } from "./config/db";
import "dotenv/config";
import express from "express";
import session from "express-session";
import passport from "./config/passport";
import cors from "cors";
const app = express();
const PORT = process.env.PORT;
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 },
  }),
);

app.use(passport.initialize());
app.use(passport.session());

app.get("/health", async (req: Request, res: Response) => {
  const response = await pool.query("SELECT NOW()");
  res.json(response.rows[0]);
});

app.listen(PORT, () => console.log(`Server ruuning: ${PORT}`));
