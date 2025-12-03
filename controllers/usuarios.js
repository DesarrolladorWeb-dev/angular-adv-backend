const { response } = require('express')
const bcrypt = require('bcryptjs')

const Usuario = require('../models/usuario');
const { generarJWT } = require('../helpers/jwt');


const getUsuarios = async (req, res) => {

    const desde = Number(req.query.desde) || 0;


    // ?COLECCION DE PROMESAS
    const [usuarios, total] = await Promise.all([
        // solo me dara la info que esta aqui nombre email role google'
        Usuario
            .find({}, 'nombre email role google img')
            .skip(desde)
            .limit(16), // el hasta
        // skip : que se salte "desde" : localhost:3000/api/usuarios?desde=10

        Usuario.countDocuments()

    ])

    res.json({
        ok: true,
        usuarios,
        total
    })
}

const crearUsuario = async (req, res = response) => {

    const { email, password, nombre } = req.body;



    try {

        const existeEmail = await Usuario.findOne({ email })

        if (existeEmail) {
            return res.status(400).json({
                ok: false,
                msg: 'El correo ya esta registrado'
            })
        }

        const usuario = new Usuario(req.body);
        // estoy apunto de crear un usuario nuevo:
        //Encriptar contraseña
        const salt = bcrypt.genSaltSync(); //data aleatoria : salt
        usuario.password = bcrypt.hashSync(password, salt)

        // Guardar el usuario
        await usuario.save();

        // Generar el token jwt
        const token = await generarJWT(usuario.id);


        res.json({
            ok: true,
            usuario,
            token
        })


    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Error inesperado ...'
        })
    }
}
const actualizarUsuario = async (req, res = response) => {

    // Validar token y comprobar si el usuario es correcto

    const uid = req.params.id;

    try {

        const usuarioDB = await Usuario.findById(uid);

        if (!usuarioDB) {
            return res.status(400).json({
                ok: false,
                msg: 'No existe un usuario por ese id'
            })
        }
        // actualizamos
        const { password, google, email, ...campos } = req.body;
        //significa que no esta actualizando el email
        if (usuarioDB.email !== email) { //si los emails son diferentes ingresa
            // si logra encontrar un usuario con el mismo email
            const existeEmail = await Usuario.findOne({ email: email });
            if (existeEmail) {
                return res.status(400).json({
                    msg: 'Ya existe un usuario con ese email'
                })
            }
        }

        // solo deberia actualizar si no es de google 
        // si no es usuario de google lo actualiza
        if (!usuarioDB.google) {
            // actualizamos el email
            campos.email = email
        } else if (usuarioDB.email !== email) { //yo se que es un usuario de google
            return res.status(400).json({
                msg: 'Usuarios de google no pueden cambiar su correo'
            })


        }





        // ?Ya no pero para saber que existe - borramos lo que no quiero actualizar : delete campos.google;

        // {new: true} para que nos muestre los datos actualizados
        const usuarioActualizado = await Usuario.findByIdAndUpdate(uid, campos, { new: true });

        res.json({
            ok: true,
            usuario: usuarioActualizado
        })


    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Error inesperado'
        })
    }

}
const borrarUsuario = async (req, res = response) => {
    const uid = req.params.id;
    try {
        // verificamos que exista el id : 
        const usuarioDB = await Usuario.findById(uid);

        if (!usuarioDB) {
            return res.status(404).json({
                ok: false,
                msg: 'No existe un usuario por ese id'
            })
        }

        await Usuario.findByIdAndDelete(uid)


        res.json({
            ok: true,
            msg: 'usuario eliminado'
        });


    } catch (error) {
        console.log(error)
        res.status(500).json({
            ok: false,
            msg: 'Hablo con el administrador'
        })
    }
}


module.exports = {
    getUsuarios,
    crearUsuario,
    actualizarUsuario,
    borrarUsuario
}