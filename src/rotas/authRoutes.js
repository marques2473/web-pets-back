const express = require("express");
const authControl = require("../controladores/authControl");

const router = express.Router();

router.post("/login", authControl.login); // ao acessar o endpoint /login, chama authControl.login
router.post("/register", authControl.register);

// esse get é EXPERIMENTAL, e não serve nenhum propósito por enquanto. pode deixar ele aí, não interfere em nada. depois eu tiro. - asa
router.get("/getToken", authControl.getToken); 

module.exports = router;
