// arquivo teste pra retornar uma string quando fizer get pela rota padrão: "/" na porta 3000
const getTest = async (req, res) => {
  try {
    const stringTeste = "teste a 1 2 34 2s 35 d6 4f75 g7 6i h7 o";
    return res.json(stringTeste);
  } catch (err) {
    return res.json({ err: err.message });
  }
};

module.exports = {
  getTest,
};
