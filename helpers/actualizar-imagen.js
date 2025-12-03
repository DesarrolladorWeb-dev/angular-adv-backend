const Usuario = require('../models/usuario');
const fs = require('fs');

const Medico = require('../models/medico');
const Hospital = require('../models/hospital');

const borrarImagen = (path) => {
    // fs : para trabajar con los archivos (leer las carpetas y archivos)
    if (fs.existsSync(path)) {
        // borrar la imagen anterior
        fs.unlinkSync(path);
    }
}


const actualizarImagen = async (tipo, id, nombreArchivo, res) => {

    let pathViejo = '';

    switch (tipo) {
        case 'medicos':
            const medico = await Medico.findById(id);
            if (!medico) {
                console.log('No es un médico por id');
                return false;
                // break;
            }

            // con esto verificamos el anterior si se repite, si es la primera vez {medico.img } como esta vacio 
            // no eliminara nada
            pathViejo = `./uploads/medicos/${medico.img}`;
            // aqui se borra si el path ya existe 
            borrarImagen(pathViejo);

            medico.img = nombreArchivo;
            await medico.save();
            return true;
            break;

        case 'hospitales':
            const hospital = await Hospital.findById(id);
            if (!hospital) {
                console.log('No es un hospital por id');
                return false;
            }
            pathViejo = `./uploads/hospitales/${hospital.img}`;
            borrarImagen(pathViejo);

            hospital.img = nombreArchivo;
            await hospital.save();
            return true;
            break;

        case 'usuarios':

            const usuario = await Usuario.findById(id);
            if (!usuario) {

                console.log('No es un usuario por id');
                return false;
                break
            }

            pathViejo = `./uploads/usuarios/${usuario.img}`;
            borrarImagen(pathViejo);
            usuario.img = nombreArchivo;
            await usuario.save();
            return true;
            break;
    }

}



module.exports = {
    actualizarImagen
}
