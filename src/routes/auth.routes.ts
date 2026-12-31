import { NextFunction, Request, Response, Router } from "express";
import { pool } from "../config/db";
import bcrypt from "bcrypt";
import { performServerHandshake } from "node:http2";
import passport from "passport";
const routerAuth = Router();

routerAuth.post("/register", async (req: Request, res: Response) => {
  try {
    const { nome, email, password } = req.body;

    if (
      typeof nome !== "string" ||
      !nome.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password.trim()
    ) {
      return res
        .status(400)
        .json({ message: "Todos os campos são obrigatórios!" });
    }

    const cleanNome = nome.trim();
    const cleanEmail = email.trim().toLowerCase();

    const existing = await pool.query(
      "SELECT id FROM funcionarios WHERE email = $1",
      [cleanEmail],
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({ message: "Email já registado." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const insertResult = await pool.query(
      "INSERT INTO funcionarios (nome, email, password) VALUES ($1, $2, $3) RETURNING id, nome, email",
      [cleanNome, cleanEmail, hashedPassword],
    );

    return res.status(201).json(insertResult.rows[0]);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Tente mais tarde." });
  }
});

routerAuth.post("/login", (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate(
    "local",
    (err: any, user: any, info?: { message?: string }) => {
      if (err) return next(err);

      if (!user) {
        return res
          .status(401)
          .json({ message: info?.message || "Credenciais inválidas." });
      }

      req.login(user, (loginErr) => {
        if (loginErr) return next(loginErr);

        return res.status(200).json({
          id: user.id,
          nome: user.nome,
          email: user.email,
        });
      });
    },
  )(req, res, next);
});

routerAuth.post(
  "/logout",
  (req: Request, res: Response, next: NextFunction) => {
    req.logout((err) => {
      if (err) return next(err);
      return res.status(200).json({ message: "Sessão terminada." });
    });
  },
);

routerAuth.get("/me", (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Não autenticado." });
  }

  return res.status(200).json(req.user);
});

export default routerAuth;
