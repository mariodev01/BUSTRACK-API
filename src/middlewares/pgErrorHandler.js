// middlewares/pgErrorHandler.js
const pgErrorHandler = (err, req, res, next) => {
    // Si NO es un error con código de Postgres, se lo pasa al siguiente middleware
    if (!err.code) {
        return next(err); 
    }

    // Si SÍ es un error de Postgres, lo procesa y responde
    switch (err.code) {
        case '23505': // UNIQUE violation
            return res.status(409).json({
                status: 409,
                error: 'Conflict',
                message: 'El registro ya existe en la base de datos.'
            });

        case '23503': // FOREIGN KEY violation
            return res.status(400).json({
                status: 400,
                error: 'Bad Request',
                message: 'La relación o ID especificado no existe.'
            });

        case '23502': // NOT NULL violation
            return res.status(400).json({
                status: 400,
                error: 'Bad Request',
                message: 'Faltan campos obligatorios por completar.'
            });
        case '23514': // // Operación de inserción o actualización
            return res.status(400).json({
                status: 400,
                error: 'Bad Request',
                message: 'No se permiten campos vacios'
            });
        case '22P02':
            let message = 'Formato de dato inválido en uno o más campos';

            if (err.message?.includes('enum')) {
                message = 'Valor no permitido para el campo de estado/categoría';
            }

            return res.status(400).json({
                status:400,
                error: 'Bad Request',
                message
            });

        default:
            // Si es un código de Postgres que no mapeaste de forma específica,
            // lo pasas al middleware global
            return next(err); 
    }
};

module.exports = pgErrorHandler;