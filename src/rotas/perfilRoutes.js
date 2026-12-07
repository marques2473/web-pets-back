const express = require("express");
const perfilController = require("../controladores/PerfilControl");
const { authMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, perfilController.getPerfil);
router.post(
   "/uploadFoto",
   authMiddleware,
   perfilController.uploadMiddleware,
   perfilController.uploadFoto,
);

module.exports = router;
