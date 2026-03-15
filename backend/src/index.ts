import { Request, Response, NextFunction } from 'express';
import express from 'express';
import cors from 'cors';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import dotenv from 'dotenv';
import { candidateRouter } from './interfaces/http/routes/candidates';

dotenv.config();

export const app = express();

const port = 3010;

app.use(cors({ origin: 'http://localhost:3000', methods: ['GET', 'POST'] }));
app.use(express.json());

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'LTI Talent Tracking API',
      version: '1.0.0',
      description: 'REST API for the LTI Applicant Tracking System',
    },
    servers: [{ url: 'http://localhost:3010' }],
  },
  apis: ['./src/interfaces/http/routes/*.ts'],
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/candidates', candidateRouter);

app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.type('text/plain');
  res.status(500).send('Something broke!');
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}
