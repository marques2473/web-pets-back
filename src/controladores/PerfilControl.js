const supabase = require("../config/database");
const { createClient } = require("@supabase/supabase-js");
const multer = require("multer");

const BUCKET = "avatars";

const storage = multer.memoryStorage();
const upload = multer({ storage });

function userClient(token) {
   return createClient(process.env.DATABASE_URL, process.env.API_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
   });
}

const getPerfil = async (req, res) => {
   try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Não autenticado" });

      const client = userClient(req.token);

      const { data, error } = await client
         .from("profiles")
         .select("avatar_url")
         .eq("id", userId)
         .maybeSingle();
      if (error) return res.status(500).json({ error: error.message });

      const avatar_url = data?.avatar_url ?? null;
      const avatarUrl = avatar_url
         ? supabase.storage.from(BUCKET).getPublicUrl(avatar_url).data.publicUrl
         : null;

      return res.json({
         user: {
            id: req.user.id,
            email: req.user.email,
            username: req.user.user_metadata?.username ?? null,
         },
         avatar_url: avatar_url,
         avatarUrl,
      });
   } catch (e) {
      return res.status(500).json({ error: e.message });
   }
};

const uploadMiddleware = upload.single("foto");

const uploadFoto = async (req, res) => {
   try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Não autenticado" });
      if (!req.file)
         return res.status(400).json({ error: "Nenhum arquivo enviado" });

      if (!req.file.mimetype?.startsWith("image/")) {
         return res.status(400).json({ error: "Envie um arquivo de imagem." });
      }

      const client = userClient(req.token);

      const { data: prevRow } = await client
         .from("profiles")
         .select("avatar_url")
         .eq("id", userId)
         .maybeSingle();
      const caminhoAnterior = prevRow?.avatar_url ?? null;

      const ext = (req.file.originalname.split(".").pop() || "jpg")
         .toLowerCase()
         .replace(/[^a-z0-9]/g, "");
      const avatar_url = `${userId}/avatar-${Date.now()}.${ext}`;

      const { error: uploadError } = await client.storage
         .from(BUCKET)
         .upload(avatar_url, req.file.buffer, { contentType: req.file.mimetype });
      if (uploadError)
         return res.status(500).json({ error: uploadError.message });

      const { data: updated, error: dbError } = await client
         .from("profiles")
         .update({ avatar_url: avatar_url })
         .eq("id", userId)
         .select("id")
         .maybeSingle();

      if (dbError) return res.status(500).json({ error: dbError.message });

      if (!updated) {
         const { error: insertError } = await client
            .from("profiles")
            .insert({ id: userId, avatar_url: avatar_url });
         if (insertError)
            return res.status(500).json({ error: insertError.message });
      }

      // Best-effort cleanup of the old file (ignore errors).
      if (caminhoAnterior && caminhoAnterior !== avatar_url) {
         await client.storage
            .from(BUCKET)
            .remove([caminhoAnterior])
            .catch(() => {});
      }

      const avatarUrl = supabase.storage.from(BUCKET).getPublicUrl(avatar_url)
         .data.publicUrl;

      return res.json({
         message: "Foto atualizada com sucesso!",
         avatar_url: avatar_url,
         avatarUrl,
      });
   } catch (error) {
      return res.status(500).json({ error: error.message });
   }
};

module.exports = { getPerfil, uploadFoto, uploadMiddleware };
