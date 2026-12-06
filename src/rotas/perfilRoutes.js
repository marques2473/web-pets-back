const express = require("express");
const perfilController = require("../controladores/perfilControl");
const router = express.Router();

router.get('/', perfilController.getPerfil);
router.put('/', perfilController.updatePerfil);
router.post('/upload', perfilController.uploadMiddleware, perfilController.uploadFoto);

module.exports = router;