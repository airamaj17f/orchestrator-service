const executionService = require("../services/execution.service");

function health(req, res) {
    res.status(200).json({ status: "ok", service: "orchestrator-service" });
}

async function execute(req, res) {
    try {
        const result = await executionService.execute();
        res.status(200).json(result);
    } catch (error) {
        console.error(error.message);
        res.status(error.status || 500).json({
            error: error.status ? error.message : "Error interno del orquestador"
        });
    }
}
module.exports = { health, execute };
