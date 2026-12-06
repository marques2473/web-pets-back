const express = require("express");
const multer = require("multer");
const petsControl = require("../controladores/petsControl");
const { authMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"];

// fotos ficam na memória só até serem enviadas ao Supabase Storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 }, // 5 MB cada, até 5 fotos
  fileFilter: (_req, file, cb) =>
    TIPOS_FOTO.includes(file.mimetype)
      ? cb(null, true)
      : cb(new Error("tipo de foto inválido")),
});

// transforma erro do multer em resposta 400 legível
function receberFotos(req, res, next) {
  upload.array("fotos", 5)(req, res, (erro) => {
    if (!erro) return next();
    const mensagem =
      erro.code === "LIMIT_FILE_SIZE"
        ? "Cada foto deve ter no máximo 5 MB."
        : "Envie até 5 fotos nos formatos JPG, PNG ou WEBP.";
    return res.status(400).json({ error: mensagem });
  });
}

router.get("/", petsControl.listar); // público
router.get("/meus", authMiddleware, petsControl.listarMeus); // logado
router.post("/", authMiddleware, receberFotos, petsControl.criar); // logado

module.exports = router;
