const { app, output } = require('@azure/functions');

// Binding sobre dbo.Autos
const sqlOutput = output.sql({
  commandText: 'dbo.Autos',
  connectionStringSetting: 'SqlConnectionString'
});

app.http('ActualizarAuto', {
  methods: ['GET', 'POST', 'PUT'],
  authLevel: 'anonymous',
  extraOutputs: [sqlOutput],

  handler: async (request, context) => {

    context.log('ActualizarAuto: petición recibida.', request.method);

    if (request.method === 'GET') {
      return {
        status: 200,
        jsonBody: {
          message: 'Endpoint ActualizarAuto activo. Usa PUT o POST para actualizar.'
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
          error: 'Cuerpo JSON inválido.'
        }
      };
    }

    // Debe venir AutoID para actualizar
    if (!auto || !auto.AutoID) {
      return {
        status: 400,
        jsonBody: {
          error: "Debe enviar 'AutoID' y los datos del vehículo."
        }
      };
    }

    // UPDATE mediante SQL Binding
    context.extraOutputs.set(sqlOutput, auto);

    return {
      status: 200,
      jsonBody: {
        message: `Auto ${auto.AutoID} actualizado exitosamente.`,
        autoEnviado: auto
      }
    };
  }
});