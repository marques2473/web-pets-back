const { createClient } = require("@supabase/supabase-js");
const WebSocket = require("ws");
const { randomUUID } = require("node:crypto");
require("dotenv").config();

const BUCKET = "pets-fotos";

// Cria um cliente NOVO do Supabase a cada uso.
// Com token => age como aquele usuário (as regras de segurança RLS do banco valem).
// Sem token => leitura pública.
// Não usamos o cliente compartilhado de config/database.js aqui porque o login
// (authControl) deixa a sessão do último usuário guardada nele.
function cliente(token) {
  return createClient(process.env.DATABASE_URL, process.env.API_KEY, {
    global: token ? { headers: { Authorization: `Bearer ${token}` } } : {},
    auth: { persistSession: false, autoRefreshToken: false },
    realtime: { transport: WebSocket },
  });
}

function urlDaFoto(db, caminho) {
  return db.storage.from(BUCKET).getPublicUrl(caminho).data.publicUrl;
}

// Cria o post e envia as fotos.
//  - user:  usuário já validado pelo authMiddleware (req.user)
//  - token: o mesmo token, para o Supabase saber quem está agindo
//  - fotos: arquivos vindos do multer (buffer + mimetype)
async function criarPost({ dados, fotos, user, token }) {
  const db = cliente(token);

  const { data: post, error } = await db
    .from("posts")
    .insert({
      user_id: user.id,
      situacao: dados.situacao,
      nome: dados.nome.trim(),
      especie: dados.especie,
      especie_outra:
        dados.especie === "outro" ? dados.especieOutra.trim() : null,
      descricao: dados.descricao.trim() || null,
      tem_dono: dados.temDono,
      nome_dono: dados.temDono ? dados.nomeDono.trim() || null : null,
    })
    .select()
    .single();

  if (error) throw error;

  const enviados = [];
  try {
    for (const [ordem, arquivo] of fotos.entries()) {
      const extensao = arquivo.originalname.split(".").pop().toLowerCase();
      const caminho = `${user.id}/${post.id}/${randomUUID()}.${extensao}`;

      const { error: erroUpload } = await db.storage
        .from(BUCKET)
        .upload(caminho, arquivo.buffer, { contentType: arquivo.mimetype });
      if (erroUpload) throw erroUpload;

      enviados.push({ post_id: post.id, caminho, ordem });
    }

    if (enviados.length > 0) {
      const { error: erroFotos } = await db.from("post_fotos").insert(enviados);
      if (erroFotos) throw erroFotos;
    }
  } catch (erro) {
    // desfaz: apaga os arquivos já enviados e o post (as fotos saem em cascata)
    if (enviados.length > 0) {
      await db.storage.from(BUCKET).remove(enviados.map((f) => f.caminho));
    }
    await db.from("posts").delete().eq("id", post.id);
    throw erro;
  }

  return post;
}

// Lista posts, do mais novo para o mais antigo.
//  - temDono: true | false => filtro "Com dono" / "Sem dono" do header (issue #4)
//  - userId:  uid          => só os posts de uma pessoa (perfil)
async function listarPosts({ temDono, userId } = {}) {
  const db = cliente();

  let consulta = db
    .from("posts")
    .select("*, post_fotos(id, caminho, ordem)")
    .order("created_at", { ascending: false });

  if (temDono !== undefined) consulta = consulta.eq("tem_dono", temDono);
  if (userId) consulta = consulta.eq("user_id", userId);

  const { data, error } = await consulta;
  if (error) throw error;

  return data.map(({ post_fotos, ...post }) => ({
    ...post,
    fotos: [...post_fotos]
      .sort((a, b) => a.ordem - b.ordem)
      .map((f) => ({ id: f.id, url: urlDaFoto(db, f.caminho) })),
  }));
}

module.exports = { criarPost, listarPosts };
