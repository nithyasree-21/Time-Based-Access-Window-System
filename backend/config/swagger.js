
const swaggerJsdoc = require("swagger-jsdoc");
const path = require("path");

const routesPath = path
    .resolve(__dirname, "../routes/*.js")
    .replace(/\\/g, "/");

console.log("Swagger scanning routes:", routesPath);

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "Time-Based Access Window System API",
            version: "1.0.0",
            description: "API documentation for the FSD-36 Time-Based Access Window System"
        },

        servers: [
            {
                url: "https://time-based-access-window-system-zjso.onrender.com",
                description: "Production Server"
            },
            {
                url: "http://localhost:5000",
                description: "Local Development Server"
            }
        ],

        components: {
            securitySchemes: {
                BearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        }
    },

    apis: [routesPath]
};

const swaggerSpec = swaggerJsdoc(options);

console.log("Swagger detected paths:", Object.keys(swaggerSpec.paths || {}));

module.exports = swaggerSpec;
