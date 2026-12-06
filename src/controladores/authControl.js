const supabase = require("../config/database");

// Fazer login e obter o Token Access JWT
const login = async (req, res) => {
   const { email, password } = req.body;

   try {
      let emailParaUsar = email;

      //se não tiver @ é username, daí procura o usuario com aquele username
      if (!email.includes("@")) {
         const { data: resolvedEmail, error: lookupError } = await supabase.rpc(
            "get_email_by_username",
            { p_username: email },
         );

         if (lookupError)
            return res.status(500).json({ error: lookupError.message });

         if (!resolvedEmail)
            return res.status(404).json({
               error: "Erro: sem usuário com esse username",
            });

         emailParaUsar = resolvedEmail;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
         email: emailParaUsar,
         password,
      });

      if (error) return res.status(401).json({ error: error.message });

      return res.json({
         message: "Login realizado com sucesso",
         token: data.session?.access_token ?? null,
         user: data.user,
      });
   } catch (error) {
      return res.status(500).json({ error: error.message });
   }
};

// Registrar e obter o token
const register = async (req, res) => {
   const { username, email, password } = req.body;

   try {
      const { data, error } = await supabase.auth.signUp({
         email,
         password,
         options: { data: { username } },
      });

      if (error) {
         console.log("401 - " + { error: error.message });
         return res.status(401).json({ error: error.message });
      }

      return res.json({
         message: "Registro realizado com sucesso",
         token: data.session.access_token,
         user: data.user,
      });
   } catch (error) {
      return res.status(500).json({ error: error.message });
   }
};

const logOut = async (req, res) => {
   const { token } = req.body;

   console.log("token para Log Out:");
   console.log(token);

   try {
      const { error } = await supabase.auth.signOut({ token });

      if (error) return res.status(401).json({ error: error.message });

      return res.json({
         message: "Log Out realizado com sucesso",
      });
   } catch (error) {
      return res.status(500).json({ error: error.message });
   }
};

// get para pegar o usuário atualmente logado
// pode ser usaro pra pegar o token com 'session.access_token'
// ou pra pegar o usuário com 'session.user' - daí pra pegar os dados do usuário: 'session.user.email', por exemplo
const getSession = async (req, res) => {
   try {
      const { data, error } = await supabase.auth.getSession();

      if (error) return res.status(401).json({ error: error.message });

      console.log("seção:");
      console.log(data.session);

      return res.json({
         message: "Seção resgatada com sucesso",
         data: data,
      });
   } catch (error) {
      return res.status(500).json({ error: error.message });
   }
};

module.exports = {
   login,
   register,
   logOut,
   getSession,
};
