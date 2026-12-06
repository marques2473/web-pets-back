const { criarPost, listarPosts } = require("../CadastroPets/Pets");

const SITUACOES = ["perdido", "encontrado", "adocao"];

// Texto vindo de fora: garante string e evita "undefined.trim()"
const texto = (v) => (typeof v === "string" ? v : "");

// o authMiddleware já garantiu que o header existe e está no formato "Bearer <token>"
const tokenDe = (req) => req.headers.authorization.split(" ")[1];

// ?temDono=true|false (sem o parâmetro = todos)
const lerTemDono = (req) =>
  req.query.temDono === undefined ? undefined : req.query.temDono === "true";

// GET /pets  (público: qualquer pessoa vê os posts)
const listar = async (req, res) => {
  try {
    return res.json(await listarPosts({ temDono: lerTemDono(req) }));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Não foi possível listar os pets." });
  }
};

// GET /pets/meus  (precisa de login: só os pets de quem está logado)
const listarMeus = async (req, res) => {
  try {
    return res.json(
      await listarPosts({ temDono: lerTemDono(req), userId: req.user.id }),
    );
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Não foi possível listar seus pets." });
  }
};

// POST /pets  (precisa de login; multipart/form-data, fotos no campo "fotos")
const criar = async (req, res) => {
  const b = req.body;
  const dados = {
    situacao: texto(b.situacao),
    nome: texto(b.nome),
    especie: texto(b.especie),
    especieOutra: texto(b.especieOutra),
    descricao: texto(b.descricao),
    temDono: b.temDono === "true",
    nomeDono: texto(b.nomeDono),
  };

  if (!SITUACOES.includes(dados.situacao))
    return res.status(400).json({ error: "Escolha o status do pet." });
  if (!dados.nome.trim())
    return res.status(400).json({ error: "Informe o nome do pet." });
  if (!dados.especie)
    return res.status(400).json({ error: "Escolha a espécie." });
  if (dados.especie === "outro" && !dados.especieOutra.trim())
    return res.status(400).json({ error: "Escreva qual é a espécie." });

  try {
    const post = await criarPost({
      dados,
      fotos: req.files ?? [],
      user: req.user,
      token: tokenDe(req),
    });
    return res.status(201).json(post);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Não foi possível cadastrar o pet." });
  }
};

module.exports = { listar, listarMeus, criar };
