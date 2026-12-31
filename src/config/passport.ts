import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcrypt";
import { pool } from "./db";

passport.use(
  new LocalStrategy(
    { usernameField: "email" },
    async (email, password, done) => {
      try {
        const query =
          "SELECT id,nome,email,password FROM funcionarios WHERE email = $1";
        const result = await pool.query(query, [email.trim()]);
        const user = result.rows[0];

        if (!user) return done(null, false);

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch)
          return done(null, false, { message: "Credenciais Inválidas!" });

        return done(null, user);
      } catch (err) {
        return done(err);
      }
    },
  ),
);

passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const query = "SELECT id, nome, email FROM funcionarios WHERE id = $1";
    const result = await pool.query(query, [id]);
    const user = result.rows[0] || false;

    return done(null, user);
  } catch (err) {
    return done(err);
  }
});

export default passport;
