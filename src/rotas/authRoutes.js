const express = require("express");
const authControl = require("../controladores/authControl");

const router = express.Router();

router.post("/login", authControl.login); // ao acessar o endpoint /login, chama authControl.login
router.post("/register", authControl.register);
router.post("/logOut", authControl.logOut);
router.get("/getSession", authControl.getSession);

module.exports = router;
