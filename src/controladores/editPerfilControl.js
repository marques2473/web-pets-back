const perfilFake = {
    id:1,
    nome: "Asa preta",
    email: "Asa.preta@email.com"
};

const getPerfil = (req, res) => {
    res.status(200).json(perfilFake);
}

const updatePerfil = (req, res) => {
    const { nome, email } = req.body;
    if(nome) perfilFake.nome = nome;
    if(email) perfilFake.email = email;
    res.status(200).json({
        message: "Perfil atualizado com sucesso",
        dados: perfilFake   
    });
}

module.exports = {
    getPerfil,
    updatePerfil,
}