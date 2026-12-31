import { Request, Response, Router } from "express";
import { pool } from "../config/db";

const routerCategorias = Router();

routerCategorias.get("/", async (req: Request, res: Response) => {
  try {
    const response = await pool.query(
      "SELECT id, nome FROM categorias ORDER BY nome ASC",
    );
    return res.json(response.rows);
  } catch (err) {
    return res.status(500).json({ message: "Tenta novamente mais tarde." });
  }
});

routerCategorias.post("/", async (req: Request, res: Response) => {
  try {
    const { nome } = req.body;
    if (typeof nome !== "string" || !nome.trim())
      return res
        .status(400)
        .json({ message: "Todos os campos são obrigatórios!" });

    const response = await pool.query(
      "INSERT INTO categorias VALUES($1) RETURNING id, nome",
      [nome.trim()],
    );
    res.status(201).json(response.rows[0]);
  } catch (err) {
    return res.status(500).json({ message: "Tenta novamente mais tarde." });
  }
});

export default routerCategorias;
