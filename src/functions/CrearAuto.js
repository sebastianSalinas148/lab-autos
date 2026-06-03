const { app, output } = require('@azure/functions');

// Output binding a la tabla dbo.Autos
const sqlOutput = output.sql({
    commandText: 'dbo.Autos',
    connectionStringSetting: 'SqlConnectionString'
});

app.http('CrearAuto', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    extraOutputs: [sqlOutput],

    handler: async (request, context) => {

        context.log('CrearAuto: petición recibida.', request.method);

        // GET solo para probar que el endpoint funciona
        if (request.method === 'GET') {
            return {
                status: 200,
                jsonBody: {
                    message: 'Endpoint CrearAuto activo. Usa POST para registrar autos.'
                }
            };
        }

        let auto;

        try {
            auto = await request.json();
        } catch (err) {
            context.log('Error parseando JSON:', err.message);

            return {
                status: 400,
                jsonBody: {
                    error: 'El cuerpo debe contener un JSON válido.'
                }
            };
        }

        // Validación mínima
        if (!auto || !auto.Placa) {
            return {
                status: 400,
                jsonBody: {
                    error: "Debe enviar al menos el campo 'Placa'."
                }
            };
        }

        // Inserta en dbo.Autos
        context.extraOutputs.set(sqlOutput, auto);

        return {
            status: 201,
            jsonBody: {
                message: 'Auto registrado exitosamente.',
                autoRegistrado: auto
            }
        };
    }
});