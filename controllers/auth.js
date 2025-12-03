const { response } = require("express");
const Usuario = require("../models/usuario");

const bcrypt = require('bcryptjs');
const { generarJWT } = require("../helpers/jwt");
const { googleVerify } = require('../helpers/google-verify');
const { getMenuFrontEnd } = require("../helpers/menu-frontend");
const login = async (req, res = response) => {

    const { email, password } = req.body;
    try {
        // verificar email
        const usuarioDB = await Usuario.findOne({ email });

        if (!usuarioDB) {
            return res.status(404).json({
                pok: false,
                msg: 'Email no encontrado'
            });
        }

        // Verificar contraseña
        const validPassword = bcrypt.compareSync(password, usuarioDB.password)
        if (!validPassword) {
            return res.status(400).json({
                ok: false,
                msg: 'la Contraseña no es valida'
            })
        }

        // Generar el token jwt
        const token = await generarJWT(usuarioDB.id);




        res.json({
            ok: true,
            token,
            menu: getMenuFrontEnd(usuarioDB.role)
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Hable con el administrador'
        })
    }
}

const googleSignIn = async (req, res = response) => {

    const googleToken = req.body.token;

    try {

        const { name, email, picture } = await googleVerify(googleToken);

        const usuarioDB = await Usuario.findOne({ email });
        let usuario;

        if (!usuarioDB) {
            // si no existe el usuario
            usuario = new Usuario({
                nombre: name,
                email,
                // crear cualquier password por el momento para crear el usuario 
                // (esto es porque no podemos ingresar la contraseña al ingresar
                //  a nuestra cuenta de google)
                password: '123',
                img: picture,
                google: true
            });
        } else {
            // existe usuario
            usuario = usuarioDB; //el que ya encontre (tenemos toda la info del usuario) 
            // para marcar que fue un usuario de google
            usuario.google = true;
        }

        // Guardar en DB
        await usuario.save();

        // Generar el TOKEN - JWT
        const token = await generarJWT(usuario.id);

        res.json({
            ok: true,
            msg: 'Google Signin',
            token,
            menu: getMenuFrontEnd(usuario.role)
        });

    } catch (error) {

        res.status(401).json({
            ok: false,
            msg: 'Token no es correcto',
        });
    }




}

const renewToken = async (req, res = response) => {
    const uid = req.uid
    //generar el token
    const token = await generarJWT(uid);

    // Obtiene toda la info del usuario a la cual pertenece el token menos el password
    const usuario = await Usuario.findById(uid);

    res.json({
        ok: true,
        // uid,
        token,
        usuario,
        menu: getMenuFrontEnd(usuario.role)


    })
}




module.exports = {
    login,
    googleSignIn,
    renewToken
}