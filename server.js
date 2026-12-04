require("dotenv").config();
const app = require("./src/app");

const port = Number(process.env.PORT || 8080);
for (const name of ["ACQUISITION_URL", "PREDICTION_URL"]) {
    if (!process.env[name]) throw new Error("Falta la variable " + name);
}
app.listen(port, () => console.log("Orquestador escuchando en el puerto " + port));
