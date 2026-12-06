const express = require("express");
const petControl = require("../controladores/PetControl");
const { authMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", petControl.listarPets);
router.get("/meusPets", authMiddleware, petControl.listarMeusPets);
router.post("/registrar", authMiddleware, petControl.criarPet);

module.exports = router;
