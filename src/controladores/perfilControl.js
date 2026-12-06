const supabase = require('../config/database'); 
const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });
const perfilFake = {
    id: 1,
    nome: "Asa preta",
    email: "Asa.preta@email.com",
    avatar_url: "" 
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
exports.uploadMiddleware = upload.single('foto');
exports.uploadFoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "Nenhum arquivo enviado" });
        }

        const file = req.file;
        const fileName = `${Date.now()}_${file.originalname}`;
        const bucketName = 'avatars'; 
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from(bucketName)
            .upload(fileName, file.buffer, {
                contentType: file.mimetype
            });

        if (uploadError) throw uploadError;

       
        const { data: urlData } = supabase.storage
            .from(bucketName)
            .getPublicUrl(fileName);


        const fotoUrl = urlData.publicUrl;
        const { error: dbError } = await supabase
            .from('profiles')
            .update({ avatar_url: fotoUrl }) 
            .eq('id', 1);

        if (dbError) {
            console.error("Aviso: A foto subiu, mas não salvou na tabela:", dbError);
        }
        res.status(200).json({ 
            message: "Foto atualizada com sucesso!", 
            url: fotoUrl 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Erro ao fazer upload da foto" });
    }
};