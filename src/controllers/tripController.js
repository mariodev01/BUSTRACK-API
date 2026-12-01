const tripService = require("../services/tripService");

const getAllTrips = async (req,res,next)=>{
    try{
        const all = await tripService.allTrips();

        res.status(200).json(all);
    }catch(error){
        next(error);
    }
};
const getTripById = async (req,res,next)=>{
    try{
        const trip = await tripService.tripById(Number(req.params.id));

        res.status(200).json(trip);
    }catch(error){
        next(error);
    }
};
const createTrip = async (req,res,next)=>{
    try{
        const {origin, destination, bus_id, status } = req.body;

        if(!origin || !destination || !bus_id || !status) 
        {
            return res.status(400).json({
                error: 'Faltan campos obligatorios',
                campos: ['origin', 'destination', 'bus_id', 'status'].filter(campo => !req.body[campo])
            });
        };

        const newTrip = await tripService.create(req.body);

        res.status(201).json(newTrip);
    }catch(error){
        next(error);
    }
};
const updateTrip = async(req,res,next)=>{
    try{
        const {origin, destination, bus_id, status } = req.body;

        if(!origin || !destination || !bus_id || !status) 
        {
            return res.status(400).json({
                error: 'Faltan campos obligatorios',
                campos: ['origin', 'destination', 'bus_id', 'status'].filter(campo => !req.body[campo])
            });
        };

        const updatedTrip = await tripService.update(Number(req.params.id),req.body);

        res.status(200).json(updatedTrip);
    }catch(error) {
        next(error);
    }
};
const deleteTrip = async (req,res,next)=>{
    try{
        const deletedTrip = await tripService.deleteTrip(Number(req.params.id));

        res.status(200).json(deletedTrip);
    }catch(error) {
        next(error);
    }
};


module.exports = {
    getAllTrips,
    getTripById,
    createTrip,
    updateTrip,
    deleteTrip
};