const driverRes = require("../repositories/DriverRepository");

const getAllDrivers = async ()=>{
    const res = await driverRes.GetAll();
    return res || [];
};

const getDriverById  = async (id) =>{
    if (!/^[1-9]\d*$/.test(id)) {
        const error = new Error('El ID debe ser un número entero positivo');
        error.status = 400;
        throw error;
    };

    const res = await driverRes.GetById(id);

    if (!res) {
        const error = new Error('El conductor solicitado no existe');
        error.status = 404; // Marcamos que es un 404 Not Found
        throw error;
    };

    return res;
};

const createDriver = async (driverBody) =>{
    if (!driverBody || Object.keys(driverBody).length === 0) {
        const error = new Error('Request body cannot be empty.');
        error.status = 400;
        throw error;
    };

    const res = await driverRes.Create(driverBody.nombre,driverBody.license);

    return res;
};

const Update = async (id,driverBody) =>{
    if (!driverBody || Object.keys(driverBody).length === 0) {
        const error = new Error('Request body cannot be empty.');
        error.status = 400;
        throw error;
    };

    if (!/^[1-9]\d*$/.test(id)) {
        const error = new Error('El ID debe ser un número entero positivo');
        error.status = 400;
        throw error;
    };

    const res = await driverRes.GetById(id);

    if (!res) {
        const error = new Error('El conductor solicitado no existe');
        error.status = 404; // Marcamos que es un 404 Not Found
        throw error;
    };

    const res2 = await driverRes.Update(driverBody.nombre,driverBody.license, id);

    return res2;
};

const Delete = async (id) =>{
    if (!/^[1-9]\d*$/.test(id)) {
        const error = new Error('El ID debe ser un número entero positivo');
        error.status = 400;
        throw error;
    };
    
    const driver = await driverRes.GetById(id);

    if (!driver) {
        const error = new Error('El conductor solicitado no existe');
        error.status = 404; // Marcamos que es un 404 Not Found
        throw error;
    };
    const res = await driverRes.Delete(id);

    return res;
};

module.exports = {
    getAllDrivers,
    getDriverById,
    createDriver,
    Update,
    Delete
}