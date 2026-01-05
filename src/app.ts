import express from 'express';
import * as helmet from 'helmet';
import * as cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { config } from './config/env.js';

const app = express();

// Security Middleware
const helmetFunc = (helmet as any).default || helmet;
app.use(helmetFunc());

const corsFunc = (cors as any).default || cors;
app.use(corsFunc({
    origin: '*', // Configure this properly in production
}));

// Rate Limiting
const rateLimitFunc = (rateLimit as any).default || rateLimit;
const limiter = (rateLimitFunc as any)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body Parsing
import unitRoutes from './routes/unitRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import authRoutes from './routes/authRoutes.js';

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/units', unitRoutes);
app.use('/api/leads', leadRoutes);

// Basic Route
app.get('/', (req, res) => {
    res.json({ message: 'Satark 2.0 API is running', env: config.nodeEnv });
});

export default app;
