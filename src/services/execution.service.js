const { randomUUID } = require("node:crypto");

function serviceError(status, message) {
    return Object.assign(new Error(message), { status });
}

async function postJson(url, body, name, signal) {
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            signal
        });
        if (!response.ok) {
            throw serviceError(502, name + " ha respondido con HTTP " + response.status);
        }
        return await response.json();
    } catch (error) {
        if (signal.aborted) throw serviceError(504, "Tiempo de ejecución agotado");
        if (error.status) throw error;
        throw serviceError(502, "No se ha podido obtener una respuesta válida de " + name);
    }
}

async function execute() {
    const signal = AbortSignal.timeout(30000);
    const sample = await postJson(process.env.ACQUISITION_URL, {}, "adquisición", signal);
    if (!sample || typeof sample.dataId !== "string" || !sample.dataId ||
        sample.featureCount !== 7 || !Array.isArray(sample.features) ||
        sample.features.length !== 7 || !sample.features.every(Number.isFinite)) {
        throw serviceError(502, "Adquisición ha devuelto una muestra incompleta");
    }

    const result = await postJson(process.env.PREDICTION_URL, {
        features: sample.features,
        meta: {
            dataId: sample.dataId,
            featureCount: sample.featureCount,
            source: "orchestrator",
            correlationId: randomUUID()
        }
    }, "predicción", signal);

    if (!result || typeof result.predictionId !== "string" || !result.predictionId ||
        !Number.isFinite(result.prediction) || typeof result.timestamp !== "string" ||
        !Number.isFinite(Date.parse(result.timestamp))) {
        throw serviceError(502, "Predicción ha devuelto un resultado incompleto");
    }
    return {
        dataId: sample.dataId,
        predictionId: result.predictionId,
        prediction: result.prediction,
        timestamp: result.timestamp
    };
}
module.exports = { execute };
