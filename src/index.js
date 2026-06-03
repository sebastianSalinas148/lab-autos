module.exports = async function (context, req) {
    context.log('CrearAuto: Procesando petición POST para INSERT.');

    const auto = req.body;

    if (auto && auto.Placa) {

        // Si no enviamos AutoID, SQL lo genera automáticamente
        context.bindings.outputSql = auto;

        context.res = {
            status: 201,
            body: {
                message: "Auto registrado exitosamente. Revisar BD para ID."
            }
        };

    } else {

        context.res = {
            status: 400,
            body: "Por favor, envíe 'Placa' y los demás campos en el JSON del cuerpo."
        };

    }
};