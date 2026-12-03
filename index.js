const express = require("express");
require("dotenv").config();

// botar os router aqui se for usar router no back

const app = express();
app.use(express.json()); // "equipa" json pro express usar
// app.use(routers) aqui

const porta = process.env.porta || 3000;

app.listen(porta, () => {
   console.log("servidor funcionando...")
});
