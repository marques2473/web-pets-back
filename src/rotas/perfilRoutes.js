const express = require("express");
const perfilController = require("../controladores/perfilControl");
const router = express.Router();

router.get('/',perfilController.getPerfil);
router.put('/',perfilController.updatePerfil);

module.exports = router;
