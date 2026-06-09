import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import simulationRoutes from './routes/simulationRoutes.js';
import alarmRoutes from './routes/alarmRoutes.js';
import maintenanceRoutes from './routes/maintenanceRoutes.js';
import { initSimulationEngine } from './services/simulationEngine.js';

// Load config environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);

// CORS config
const corsOptions = {
  origin: '*', // Allow all in dev
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json());

// Socket.IO configuration
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Swagger API Document definition
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'AquaTwin - Wastewater Treatment Digital Twin API',
      version: '1.0.0',
      description: 'REST and WebSocket API documentation for AquaTwin simulation pilot platform.',
      contact: {
        name: 'Technical Support Team',
        email: 'support@aquatwin.io'
      }
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 5000}`,
        description: 'Development Server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: ['./routes/*.js', './server.js'] // Path to APIs
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Basic checking endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'AquaTwin - Wastewater Tertiary Treatment Pilot Digital Twin API Server',
    time: new Date(),
    documentation: '/api-docs'
  });
});

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/simulation', simulationRoutes);
app.use('/api/alarms', alarmRoutes);
app.use('/api/maintenance', maintenanceRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Start Database & Listen
const startServer = async () => {
  await connectDB();
  
  // Initialize Real-time Simulation Engine
  initSimulationEngine(io);

  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`[Server] AquaTwin server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    console.log(`[Docs] Swagger documentation available at http://localhost:${PORT}/api-docs`);
  });
};

startServer();
