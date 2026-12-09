const db = require("../config/db");
const tr = require("../repositories/TripRepository");

//Auxiliares
const br = require('../repositories/BusRepository');
const bs = require('../repositories/BusStatusRepository');

const estadosValidos = ['IN_PROGRESS','CANCELLED','FINISHED'];

const allTrips = async()=>{
    const res = await tr.GetAll();

    return res || [];
};

const tripById = async (id)=>{
    //const id = req.params.id;
    if (!/^[1-9]\d*$/.test(id)) {
        const error = new Error('El ID debe ser un número entero positivo');
        error.status = 400;
        throw error;
    };

    const res = await tr.GetById(id);

    if(!res){
        const error = new Error('El viaje solicitado no existe');
        error.status = 404; // Marcamos que es un 404 Not Found
        throw error;
    };

    return res;
};

const create = async (tripBody)=>{
    if(!tripBody || Object.keys(tripBody).length === 0) {
        const error = new Error('Request body cannot be empty.');
        error.status = 400;
        throw error;
    };

    if(!/^[1-9]\d*$/.test(tripBody.bus_id)) {
        const error = new Error('El Bus ID debe ser un número entero positivo');
        error.status = 400;
        throw error;
    };

    const existe = await br.GetById(tripBody.bus_id);

    const infoBus = await bs.EstadoXBus(tripBody.bus_id);

    const infoTrip = "SELECT * FROM trips WHERE bus_id = $1 and status = 'IN_PROGRESS' ";

    const result2 = await db.query(infoTrip,[tripBody.bus_id]);

    const registro2 = result2.rowCount;

    if(!existe){
        const error = new Error("No existe bus con ese Id");
        error.status = 404;
        throw error;
    };

    if(infoBus.length <= 0){
        const error = new Error("El bus no tiene estatus actualmente");
        error.status = 400;
        throw error;
    };

    if(registro2 >=1){
        const error = new Error("Ya el autobus tiene un viaje en progeso");
        error.status = 400;
        throw error;
    };

    if(infoBus[0].estado !== "ACTIVE"){
        const error = new Error("El autobús no está disponible para iniciar un viaje");
        error.status = 400;
        throw error;
    };

    if(typeof tripBody.origin !== 'string' || typeof tripBody.destination !== 'string'){
        const error = new Error("El dato introducido en el destino o el origen no es valido, favor introducir texto");
        error.status = 400;
        throw error;
    };

    if(!tripBody.origin.trim().length > 0 || !tripBody.destination.trim().length > 0){
        const error = new Error("El origen o destino del viaje no acepta valores nulos ni vacios");
        error.status = 400;
        throw error;
    };  


    if(tripBody.origin.toLowerCase() === tripBody.destination.toLowerCase()){
        const error = new Error("El origen y el destino deben ser diferentes.");
        error.status = 400;
        throw error;
    };

    if(!estadosValidos.includes(tripBody.status)){
        const error = new Error("Estado ingresado no es valido, solo estan permitidos los siguientes estados: IN_PROGRESS,CANCELLED,FINISHED");
        error.status = 400;
        throw error;
    };

    const res = await tr.Create(tripBody.bus_id,tripBody.origin,tripBody.destination,tripBody.departure,tripBody.arrival,tripBody.status);

    return res;
};

const update = async (id,tripBody)=>{
    if(!tripBody || Object.keys(tripBody).length === 0) {
        const error = new Error('Request body cannot be empty.');
        error.status = 400;
        throw error;
    };

    if(!/^[1-9]\d*$/.test(id)) {
        const error = new Error('El ID debe ser un número entero positivo');
        error.status = 400;
        throw error;
    };

    const trip = await tripById(id);

    if (!/^[1-9]\d*$/.test(tripBody.bus_id)) {
        const error = new Error('El Bus ID debe ser un número entero positivo');
        error.status = 400;
        throw error;
    };

    const existe = await br.GetById(tripBody.bus_id);

    const infoBus = await bs.EstadoXBus(tripBody.bus_id);

    const infoTrip = "SELECT * FROM trips WHERE bus_id = $1 and status = 'IN_PROGRESS' ";

    const result2 = await db.query(infoTrip,[tripBody.bus_id]);

    const registro2 = result2.rowCount;

    if(!trip){
        const error = new Error("No hay un viaje registrado con ese Id");
        error.status = 404;
        throw error;
    };

    if(!existe){
        const error = new Error("No existe bus con ese Id");
        error.status = 404;
        throw error;
    };

    if(infoBus.length <= 0){
        const error = new Error("El bus no tiene estatus actualmente");
        error.status = 400;
        throw error;
    };

    if(infoBus[0].estado !== "ACTIVE"){
        const error = new Error("El autobús no está disponible para iniciar un viaje");
        error.status = 400;
        throw error;
    };

    if(registro2 >=1){
        const error = new Error("Ya el autobus tiene un viaje en progeso");
        error.status = 400;
        throw error;
    };

    if(typeof tripBody.origin !== 'string' || typeof tripBody.destination !== 'string'){
        const error = new Error("El dato introducido en el destino o el origen no es valido, favor introducir texto");
        error.status = 400;
        throw error;
    };

    if(!tripBody.origin.trim().length > 0 || !tripBody.destination.trim().length > 0){
        const error = new Error("El origen o destino del viaje no acepta valores nulos ni vacios");
        error.status = 400;
        throw error;
    };  

    if(tripBody.origin.toLowerCase() === tripBody.destination.toLowerCase()){
        const error = new Error("El origen y el destino deben ser diferentes.");
        error.status = 400;
        throw error;
    };

    if(trip.status === "FINISHED"){
        const error = new Error("Ya el viaje tiene status terminado y no se puede modificar sus datos");
        error.status = 400;
        throw error;
    }else if(trip.status === "CANCELLED"){
        const error = new Error("El viaje tiene estatus cancelado y no se puede modificar sus datos");
        error.status = 400;
        throw error;
    };

    if(!estadosValidos.includes(tripBody.status)){
        const error = new Error("Estado ingresado no es valido, solo estan permitidos los siguientes estados: IN_PROGRESS,CANCELLED,FINISHED");
        error.status = 400;
        throw error;
    };

    const res = await tr.Update(tripBody.bus_id,tripBody.origin,tripBody.destination,tripBody.status,id);

    return res;
};

const deleteTrip = async (id)=>{
    if (!/^[1-9]\d*$/.test(id)) {
        const error = new Error('El ID debe ser un número entero positivo');
        error.status = 400;
        throw error;
    };

    const res = await tr.GetById(id);

    if(!res){
        const error = new Error('El viaje solicitado no existe');
        error.status = 404; // Marcamos que es un 404 Not Found
        throw error;
    };

    const res2 = await tr.DeleteT(id);

    return res2;
};

module.exports = {
    allTrips,
    tripById,
    create,
    update,
    deleteTrip
};