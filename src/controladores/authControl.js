const supabase = require("../config/database");

// Fazer login e obter o Token Access JWT
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // faz uma chamada na API do supabase com campos "email" e "password"
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) return res.status(401).json({ error: error.message });

    // retorna um json com uma "mensagem", o token da seção (retornado do Supabase), e o usuário (tbm retornado do Supabase)
    return res.json({
      // retorna ('res') tanto uma "message", um "token" que vem do objeto supabase.auth.signInWithPassword, e um "user", que veio do mesmo objeto.
      message: "Login realizado com sucesso",
      token: data.session.access_token, // OBS: tokens expiram
      user: data.user,
      code: data.code,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Registrar e obter o token
const register = async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) return res.status(401).json({ error: error.message });

    return res.json({
      message: "Registro realizado com sucesso",
      token: data.session.access_token,
      user: data.user,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// EXPERIMENTAL
const getToken = async (req, res) => {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error) return res.status(401).json({ error: error.message });

    return res.json({
      token: data.session.access_token,
      user: data.user,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  login,
  register,
  getToken,
};
