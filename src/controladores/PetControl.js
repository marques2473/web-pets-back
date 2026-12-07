const supabase = require("../config/database");

function toCard(post) {
   const { post_fotos, ...resto } = post;
   const fotos = [...(post_fotos ?? [])]
      .sort((a, b) => a.ordem - b.ordem)
      .map((f) => ({
         id: f.id,
         url: supabase.storage.from("posts").getPublicUrl(f.caminho).data
            .publicUrl,
      }));
   return { ...resto, fotos };
}

// GET /pets?temDono=true|false   (público)
const listarPets = async (req, res) => {
   try {
      const { temDono } = req.query;
      let query = supabase
         .from("posts")
         .select("*, post_fotos(id, caminho, ordem)");

      if (temDono === "true") query = query.eq("tem_dono", true);
      else if (temDono === "false") query = query.eq("tem_dono", false);

      const { data, error } = await query;
      if (error) return res.status(500).json({ error: error.message });

      return res.json(data.map(toCard));
   } catch (e) {
      return res.status(500).json({ error: e.message });
   }
};

// GET /pets/meusPets   (autenticado)
const listarMeusPets = async (req, res) => {
   try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Não autenticado" });

      const { data, error } = await supabase
         .from("posts")
         .select("*, post_fotos(id, caminho, ordem)")
         .eq("user_id", userId);

      if (error) return res.status(500).json({ error: error.message });
      return res.json(data.map(toCard));
   } catch (e) {
      return res.status(500).json({ error: e.message });
   }
};

// POST /pets/registrar   (autenticado, multipart com campo "fotos")
const criarPet = async (req, res) => {
   try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Não autenticado" });

      const caminhos = [];
      for (const foto of req.files ?? []) {
         const caminho = `pets/${userId}/${Date.now()}-${foto.originalname}`;
         const { error: uploadError } = await supabase.storage
            .from("posts")
            .upload(caminho, foto.buffer, { contentType: foto.mimetype });
         if (uploadError)
            return res.status(500).json({ error: uploadError.message });
         caminhos.push(caminho);
      }

      const { data: post, error } = await supabase
         .from("posts")
         .insert({ ...req.body, user_id: userId })
         .select()
         .single();
      if (error) return res.status(500).json({ error: error.message });

      if (caminhos.length) {
         const linhas = caminhos.map((caminho, i) => ({
            post_id: post.id,
            caminho,
            ordem: i,
         }));
         const { error: fotosErr } = await supabase
            .from("post_fotos")
            .insert(linhas);
         if (fotosErr) return res.status(500).json({ error: fotosErr.message });
      }

      return res.status(201).json(post);
   } catch (error) {
      return res.status(500).json({ error: error.message });
   }
};

module.exports = { listarPets, listarMeusPets, criarPet };
