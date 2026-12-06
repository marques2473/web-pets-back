const { supabase } = require("./config/database");

const BUCKET = "pets-fotos";

// Lista predefinida de espécies (usada no formulário e nos cards).
// "outro" libera um campo de texto no formulário.
const especies = [
  { valor: "cachorro", rotulo: "Cachorro" },
  { valor: "gato", rotulo: "Gato" },
  { valor: "outro", rotulo: "Outro" },
];

function urlDaFoto(caminho) {
  return supabase.storage.from(BUCKET).getPublicUrl(caminho).data.publicUrl;
}

//cria os posts e envia as fotos para o Supabase
async function criarPost({ dados, fotos }) {
  const { data: auth } = await supabase.auth.getUser();
  const user = auth?.user;
  if (!user)
    throw new Error("Você precisa estar logado para cadastrar um pet.");

  const { data: post, error } = await supabase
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
      const extensao = arquivo.name.split(".").pop().toLowerCase();
      const caminho = `${user.id}/${post.id}/${crypto.randomUUID()}.${extensao}`;

      const { error: erroUpload } = await supabase.storage
        .from(BUCKET)
        .upload(caminho, arquivo);
      if (erroUpload) throw erroUpload;

      enviados.push({ post_id: post.id, caminho, ordem });
    }

    if (enviados.length > 0) {
      const { error: erroFotos } = await supabase
        .from("post_fotos")
        .insert(enviados);
      if (erroFotos) throw erroFotos;
    }
  } catch (erro) {
    // desfaz: apaga os arquivos já enviados e o post
    if (enviados.length > 0) {
      await supabase.storage
        .from(BUCKET)
        .remove(enviados.map((f) => f.caminho));
    }
    await supabase.from("posts").delete().eq("id", post.id);
    throw erro;
  }

  return post;
}

// Lista posts, do mais novo para o mais antigo.
// temDono: true | false => filtro "Com dono" / "Sem dono" do header
// userId: uid => só os posts de uma pessoa (perfil)
async function listarPosts({ temDono, userId } = {}) {
  let consulta = supabase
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
      .map((f) => ({ id: f.id, url: urlDaFoto(f.caminho) })),
  }));
}

module.exports = { 
  especies, 
  criarPost, 
  listarPosts };
