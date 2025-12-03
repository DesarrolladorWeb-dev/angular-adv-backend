
const {
    Schema,
    model
} = require('mongoose')

const HospitalSchema = Schema({

    nombre: {
        type: String,
        required: true
    },
    img: {
        type: String,
    },
    usuario: {
        required: true,
        type: Schema.Types.ObjectId,
        ref: 'Usuario'
    }

    // para que en la basede datos tenga ese nombre : hospitales
}, { collection: 'hospitales' });



HospitalSchema.method('toJSON', function () {
    const { __v, ...object } = this.toObject();
    return object;
})


// lo pone en plural por defecto
module.exports = model('Hospital', HospitalSchema)