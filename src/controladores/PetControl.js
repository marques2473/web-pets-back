const supabase = require("../config/database");

// GET /pets?temDono=true|false   (público)
const listarPets = async (req, res) => {
   try {
      const { temDono } = req.query;
      let query = supabase.from("posts").select("*");

      if (temDono === "true") query = query.eq("tem_dono", true);
      else if (temDono === "false") query = query.eq("tem_dono", false);

      const { data, error } = await query;
      if (error) return res.status(500).json({ error: error.message });

      return res.json(data);
   } catch (error) {
      return res.status(500).json({ error: error.message });
   }
};

// GET /pets/meusPets   (autenticado)
const listarMeusPets = async (req, res) => {
   try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Não autenticado" });

      const { data, error } = await supabase
         .from("posts")
         .select("*")
         .eq("user_id", userId);

      if (error) return res.status(500).json({ error: error.message });
      return res.json(data);
   } catch (error) {
      return res.status(500).json({ error: error.message });
   }
};

// POST /pets/registrar   (autenticado, multipart com campo "fotos")
const criarPet = async (req, res) => {
   try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Não autenticado" });

      const urls = [];
      for (const foto of req.files ?? []) {
         const nomeArquivo = `pets/${userId}/${Date.now()}-${foto.originalname}`;
         const { error: uploadError } = await supabase.storage
            .from("posts")
            .upload(nomeArquivo, foto.buffer, { contentType: foto.mimetype });
         if (uploadError)
            return res.status(500).json({ error: uploadError.message });

         const { data: urlData } = supabase.storage
            .from("posts")
            .getPublicUrl(nomeArquivo);
         urls.push(urlData.publicUrl);
      }

      const { data, error } = await supabase
         .from("posts")
         .insert({ ...req.body, user_id: userId, fotos: urls })
         .select()
         .single();

      if (error) return res.status(500).json({ error: error.message });
      return res.status(201).json(data);
   } catch (error) {
      return res.status(500).json({ error: error.message });
   }
};

module.exports = { listarPets, listarMeusPets, criarPet };
