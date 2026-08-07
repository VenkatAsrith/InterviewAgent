import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import config from './config/index.js';
import router from './routes/interviewRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Middlewares
app.use(cors({
  origin: config.clientOrigin,
  credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));

// Mount Router
app.use('/api', router);

// Standard Health Check Route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      env: config.env
    }
  });
});

// Centralized error handling
app.use(errorHandler);

export default app;
