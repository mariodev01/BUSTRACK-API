const busInfo = require("../services/BusServices");
const busEstadoRes = require("../repositories/BusStatusRepository");

//Auxiliar
const EstadosValidos = ['ACTIVE','INACTIVE','MAINTENANCE'];

const GetStatus = async () =>{
    const res = await busEstadoRes.GetAll();
    return res || [];
};

const GetStatusById = async(id) =>{
    if (!/^[1-9]\d*$/.test(id)) {
        const error = new Error('El ID debe ser un número entero positivo');
        error.status = 400;
        throw error;
    };

    const res = await busEstadoRes.GetById(id);

    if (!res) {
        const error = new Error('El Bus Estado solicitado no existe');
        error.status = 404; // Marcamos que es un 404 Not Found
        throw error;
    };

    return res;
};

const CreateStatus = async (body)=>{
    if(!body || Object.keys(body).length === 0) {
        const error = new Error('Request body cannot be empty.');
        error.status = 400;
        throw error;    
    };

    if(!/^[1-9]\d*$/.test(body.bus_id)) {
        const error = new Error('El Bus ID debe ser un número entero positivo');
        error.status = 400;
        throw error;
    };


    const infoEstado = await busInfo.BusById(body.bus_id);

    // Opción 1: Validando el tipo de dato de forma segura
    if (
    body.current_passengers === null ||
    body.current_passengers === undefined ||
    (typeof body.current_passengers === 'string' && body.current_passengers.trim() === "")
    ){
        const error = new Error('No se aceptan valores vacios ni nulos');
        error.status = 400;
        throw error;
    }

    if(!Number.isFinite(Number(body.current_passengers)) || Number(body.current_passengers) < 0){
        const error = new Error('El valor digitado no es un numero o es menor a cero');
        error.status = 400;
        throw error;
    };

    if(Number(body.current_passengers) > infoEstado.capacity){
        const error = new Error('La cantidad de pasajeros supera la capacidad del autobús');
        error.status = 400;
        throw error;
    };

    if(!EstadosValidos.includes(body.status)){
        const error = new Error('Estado ingresado no es valido, solo estan permitido los siguientes estados: ACTIVE,INACTIVE,MAINTENANCE');
        error.status = 400;
        throw error;
    };

    const res = await busEstadoRes.Create(body.bus_id,body.status,body.current_passengers,body.next_stop);

    return res
};

const updateStatus = async (id,body)=>{
    if(!body || Object.keys(body).length === 0) {
        const error = new Error('Request body cannot be empty.');
        error.status = 400;
        throw error;    
    };

    if(!/^[1-9]\d*$/.test(id)) {
        const error = new Error('El Bus ID debe ser un número entero positivo');
        error.status = 400;
        throw error;
    };

    // Opción 1: Validando el tipo de dato de forma segura
    if (
    body.current_passengers === null ||
    body.current_passengers === undefined ||
    (typeof body.current_passengers === 'string' && body.current_passengers.trim() === "")
    ){
        const error = new Error('No se aceptan valores vacios ni nulos');
        error.status = 400;
        throw error;
    }
    
    //No se si esto es una buena practica
    await GetStatusById(id);

    const infoEstado = await busInfo.BusById(body.bus_id);

    if(!Number.isFinite(Number(body.current_passengers)) || Number(body.current_passengers) < 0){
        const error = new Error('El valor digitado no es un numero o es menor a cero');
        error.status = 400;
        throw error;
    };

    if(Number(body.current_passengers) > infoEstado.capacity){
        const error = new Error('La cantidad de pasajeros supera la capacidad del autobús');
        error.status = 400;
        throw error;
    };

    if(!EstadosValidos.includes(body.status)){
        const error = new Error('Estado ingresado no es valido, solo estan permitido los siguientes estados: ACTIVE,INACTIVE,MAINTENANCE');
        error.status = 400;
        throw error;
    };
    
    const res2 = await busEstadoRes.Update(body.bus_id,body.status,body.current_passengers,body.next_stop,id);

    return res2;
};

const deleteStatus = async (id)=>{
    if(!/^[1-9]\d*$/.test(id)) {
        const error = new Error('El ID debe ser un número entero positivo');
        error.status = 400;
        throw error;
    };

    const busS = await busEstadoRes.GetById(id);

    if (!busS) {
        const error = new Error('El Bus Estado solicitado no existe');
        error.status = 404; // Marcamos que es un 404 Not Found
        throw error;
    };
    const res = await busEstadoRes.Delete(id);

    return res;
};

module.exports = {
    GetStatus,
    GetStatusById,
    CreateStatus,
    updateStatus,
    deleteStatus
};