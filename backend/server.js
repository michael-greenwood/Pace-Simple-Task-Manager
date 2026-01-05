import express from 'express';
import cors from 'cors';
import taskRoutes from './routes/tasks.js';
import authTestRoutes from './routes/authTest.js';
import { authenticateToken } from './authMiddleware.js';
import dotenv from 'dotenv';
import fileRoutes from './routes/fileRoutes.js';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
console.log('Starting server...');
app.use((req, res, next) => {
  console.log(`🛰️ ${req.method} ${req.path}`);
  next();
});

const corsOptions = {
  origin: ['http://localhost:5173', 'http://132.156.103.106:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));

app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    res.header('Access-Control-Allow-Origin', req.headers.origin); 
    res.header('Access-Control-Allow-Methods', corsOptions.methods.join(','));
    res.header('Access-Control-Allow-Headers', corsOptions.allowedHeaders.join(','));
    return res.sendStatus(204);
  }
  next();
});


// Parse JSON
app.use(express.json());
// Routes
app.use('/auth', authTestRoutes);
app.use('/tasks', authenticateToken, taskRoutes);
app.use('/files', authenticateToken, fileRoutes); 
// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Pace backend running on http://localhost:${PORT}`);
});
