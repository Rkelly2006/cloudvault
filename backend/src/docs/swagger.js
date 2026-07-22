const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Cloud Storage System API',
      version: '1.0.0',
      description:
        'REST API for a Cloud-Based File Storage & Sharing System with ML features. ' +
        'Final-year project demonstrating clean architecture, real-time updates, and ML integration.',
    },
    servers: [{ url: 'http://localhost:5000', description: 'Local dev' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

const spec = swaggerJsdoc(options);

function setupSwagger(app) {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(spec, { customSiteTitle: 'Cloud Storage API' }));
  app.get('/api/docs.json', (req, res) => res.json(spec));
}

module.exports = { setupSwagger };
