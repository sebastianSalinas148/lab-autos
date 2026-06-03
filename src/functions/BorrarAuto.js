const { app } = require('@azure/functions');
const sql = require('mssql');

app.http('BorrarAuto', {
  methods: ['DELETE', 'POST'],
  authLevel: 'anonymous',

  handler: async (request, context) => {

    context.log('BorrarAuto: Procesando petición DELETE/POST.');

    let body;

    try {
      body = await request.json();
    } catch (err) {
      context.log('Error parseando JSON:', err.message);

      return {
        status: 400,
        jsonBody: {
          error: 'Cuerpo JSON inválido.'
        }
      };
    }

    // Debe venir AutoID
    if (!body || !body.AutoID) {
      return {
        status: 400,
        jsonBody: {
          error: "Debe enviar 'AutoID' en el cuerpo para borrar."
        }
      };
    }

    const autoId = body.AutoID;

    let pool;

    try {

      let connStr = process.env.SqlConnectionString;

      if (!connStr) {
        return {
          status: 500,
          jsonBody: {
            error: 'No se encontró SqlConnectionString.'
          }
        };
      }

      connStr = connStr.replace('Initial Catalog=', 'Database=');

      context.log('Conectando a SQL para borrar auto...');

      pool = await sql.connect(connStr);

      const result = await pool
        .request()
        .input('AutoID', sql.Int, autoId)
        .query('DELETE FROM dbo.Autos WHERE AutoID = @AutoID');

      const filas = result.rowsAffected?.[0] ?? 0;

      if (filas === 0) {
        return {
          status: 404,
          jsonBody: {
            error: `No se encontró el auto ${autoId} para borrar.`
          }
        };
      }

      return {
        status: 200,
        jsonBody: {
          message: `Auto ${autoId} eliminado exitosamente.`,
          filasAfectadas: filas
        }
      };

    } catch (err) {

      context.log('Error al borrar auto:', err);

      return {
        status: 500,
        jsonBody: {
          error: 'Error interno al borrar el auto.',
          detalle: err.message || String(err)
        }
      };

    } finally {

      try {
        if (pool) await pool.close();
      } catch (_) {
        // Ignorar error al cerrar conexión
      }

    }
  }
});