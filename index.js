const express = require("express");
const cors = require("cors")
require("dotenv").config();

const testRouter = require("./src/rotas/testRouter");
const authRouter = require("./src/rotas/authRoutes");

const app = express();
app.use(express.json()); // "equipa" json pro express usar
// não tirar o cors por favor
app.use(cors()) // cors é necessário pra quando o servidor local e o App (front) tão em portas diferentes
app.use(testRouter)
app.use("/auth", authRouter)

const porta = process.env.porta || 3000;

app.listen(porta, () => {
  console.log("servidor funcionando...");
});
