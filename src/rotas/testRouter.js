// ARQUIVO TESTE IGNORAR
const express = require("express");
const controller = require("../controladores/testControl");
const router = express.Router();

router.get("/", controller.getTest);

module.exports = router;
