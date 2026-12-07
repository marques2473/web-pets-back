const express = require("express");
const multer = require("multer"); 
const petControl = require("../controladores/PetControl");
const { authMiddleware } = require("../middleware/authMiddleware");

const upload = multer({ storage: multer.memoryStorage() }); // pra lidar com o objeto q o Form na tela de cadastro de pet tenta enviar

const router = express.Router();

router.get("/", petControl.listarPets);
router.get("/meusPets", authMiddleware, petControl.listarMeusPets);
router.post(
   "/registrar",
   authMiddleware,
   upload.array("fotos"),
   petControl.criarPet,
);

module.exports = router;
