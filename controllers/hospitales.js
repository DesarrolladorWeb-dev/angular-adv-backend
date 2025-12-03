const { response } = require("express")
const Hospital = require('../models/hospital')

const getHospitales = async (req, res = response) => {

    const hospitales = await Hospital.find()
        .populate('usuario', 'nombre img ')



    res.json({
        ok: true,
        hospitales
    })
}
const crearHospital = async (req, res = response) => {

    // que se encontraba en el token , que se autentico con el token
    const uid = req.uid

    const hospital = new Hospital({
        usuario: uid,
        ...req.body
    });

    try {
        const hospitalDB = await hospital.save();

        res.json({
            ok: true,
            hospital: hospitalDB
        })

    } catch (error) {
        res.status(500).json({
            ok: false,
            msg: 'Hablecon el administrador'
        })
    }




}

const actualizarHospital = async (req, res = response) => {

    const id = req.params.id;
    const uid = req.uid;

    try {

        const hospital = await Hospital.findById(id)
        if (!hospital) {
            return res.status(404).json({
                ok: false,
                msg: 'hospital no encontrado por id'
            })
        }
        const cambiosHospitales = {
            ...req.body,
            // el ultimo cliente que modifico el hospital
            // al campo usuario lo relacionamos al uid del usuario
            usuario: uid
        }


        const hospitalActualizado = await Hospital.findByIdAndUpdate(id, cambiosHospitales, { new: true })

        res.json({
            ok: true,
            hospital: hospitalActualizado
        })


    } catch (error) {
        res.status(500).json({
            ok: false,
            msg: 'Hable con el administrador'
        })
    }
}

const borrarHospital = async (req, res = response) => {

    const id = req.params.id;


    try {

        const hospital = await Hospital.findById(id)
        if (!hospital) {
            return res.status(404).json({
                ok: false,
                msg: 'hospital no encontrado por id'
            })
        }

        await Hospital.findByIdAndDelete(id);

        res.json({
            ok: true,
            msg: 'Hospital eliminado'
        })


    } catch (error) {
        res.status(500).json({
            ok: false,
            msg: 'Hable con el administrador'
        })
    }
}
module.exports = {
    getHospitales,
    crearHospital,
    actualizarHospital,
    borrarHospital,
}