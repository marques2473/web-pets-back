const perfilFake = {
    id:1,
    nome: "Asa preta",
    email: "Asa.preta@email.com"
};

exports.getPerfil = (req, res) => {
    res.status(200).json(perfilFake);
}

exports.updatePerfil = (req, res) => {
    const { nome, email } = req.body;
    if(nome) perfilFake.nome = nome;
    if(email) perfilFake.email = email;
    res.status(200).json({
        message: "Perfil atualizado com sucesso",
        dados: perfilFake   
    });
}