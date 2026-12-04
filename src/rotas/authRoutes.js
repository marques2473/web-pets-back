const express = require('express');
const authControl = require('../controladores/authControl');

const router = express.Router();

router.post('/login', authControl.login); // ao acessar o endpoint /login, chama authControl.login
router.post('/register', authControl.register);

module.exports = router;