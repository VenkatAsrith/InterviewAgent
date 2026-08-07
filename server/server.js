import app from './app.js';
import config from './config/index.js';
import { connectDB } from './config/db.js';

const PORT = config.port;

// Connect to MongoDB
await connectDB();

const server = app.listen(PORT, () => {
  console.log(`=============================================`);
  console.log(`🚀 Interview Agent Server running on port ${PORT}`);
  console.log(`🏥 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`=============================================`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});
