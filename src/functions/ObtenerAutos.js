const { app, input } = require('@azure/functions');

// Input binding: ejecuta SELECT * FROM dbo.Autos
const sqlInput = input.sql({
  commandText: 'SELECT * FROM dbo.Autos',
  commandType: 'Text',
  connectionStringSetting: 'SqlConnectionString'
});

app.http('ObtenerAutos', {
  methods: ['GET'],
  authLevel: 'anonymous',
  extraInputs: [sqlInput],

  handler: async (request, context) => {

    context.log('ObtenerAutos: leyendo autos desde la BD.');

    // El binding ejecuta el SELECT automáticamente
    const autos = context.extraInputs.get(sqlInput);

    return {
      status: 200,
      jsonBody: autos
    };
  }
});