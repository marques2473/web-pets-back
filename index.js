const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRouter = require("./src/rotas/authRoutes");
const perfilRouter = require("./src/rotas/perfilRoutes");
const petsRouter = require("./src/rotas/petsRoutes");

const app = express();
// não tirar o cors por favor
app.use(cors()); // cors é necessário pra quando o servidor local e o App (front) tão em portas diferentes
app.use(express.json()); // "equipa" json pro express usar
app.use(express.urlencoded());
app.use("/auth", authRouter);
app.use("/perfil", perfilRouter);
app.use("/pets", petsRouter);

const porta = process.env.PORTA || 3000;

app.listen(porta, () => {
   console.log("servidor funcionando...");
});
