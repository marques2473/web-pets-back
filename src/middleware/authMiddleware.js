const supabase = require("../config/database");

// token é um código hash
// quando se faz login com sucesso, o Supabase retorna um token (ver o authControl.js na pasta de controladores)
// usar esse token garante q o usuário ainda tá logado (segudança)

// authMiddleware valida o token. Assegura que o usuário tá logado
const authMiddleware = async (req, res, next) => {
   const authHeader = req.headers.authorization;

   // se tiver nulo ↓
   if (!authHeader) {
      console.log("authMiddleware erro 401 - sem authorization header");
      return res.status(401).json({ error: "sem authorization header" });
   }

   // o authHeader vem em formato "Bearer <TOKEN>", a vírgula solta aqui ',' é pra jogar fora o "Bearer"
   const [, token] = authHeader.split(" "); // split (quebra a string em um array e ) parte a string em duas, a parte antes do espaço (" "), no caso "Bearer" e a parte de depois, o token do usuario
   if (!token) {
      console.log("authMiddleware erro 401 - formato de token invalido");
      return res.status(401).json({ error: "formato de token invalido" });
   }
   try {
      // valida o token usando a API do próprio Supabase
      const {
         data: { user },
         error,
      } = await supabase.auth.getUser(token);
      // se retornou um erro ou não retornou nenhum usuário, usando o token ↓
      if (error || !user) {
         console.log("authMiddleware erro 401 - token invalido ou expirado");
         return res.status(401).json({ error: "token invalido ou expirado" });
      }

      // coloca o usuário logado no req.user
      // pra anexar ele na requisição
      req.user = user;
      req.token = token;
      // next() é usado em middleware (middleware significa q vai tá no meio, ou seja, vai aparecer após algo, e antes de algo, e justamente pra ir pro próximo precisa retornar o próximo, "next()")
      return next();
   } catch (err) {
      console.log("authMiddleware erro 500 - falha na autenticação do token");
      return res.status(500).json({ error: "falha na autenticação do token" });
   }
};

module.exports = {
   authMiddleware,
};
