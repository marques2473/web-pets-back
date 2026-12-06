const express = require("express");
const perfilController = require("../controladores/editPerfilControl");
const router = express.Router();

router.get('/',perfilController.getPerfil);
router.put('/',perfilController.updatePerfil);

module.exports = router;
