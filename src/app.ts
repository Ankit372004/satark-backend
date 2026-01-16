import express from 'express';
import * as helmet from 'helmet';
import * as cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { config } from './config/env.js';

const app = express();

// Security Middleware
const helmetFunc = (helmet as any).default || helmet;
app.use(helmetFunc({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));

const corsFunc = (cors as any).default || cors;
app.use(corsFunc({
    origin: '*', // Configure this properly in production
}));

// Rate Limiting
const rateLimitFunc = (rateLimit as any).default || rateLimit;
const limiter = (rateLimitFunc as any)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10000, // Limit each IP to 10000 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);

// Body Parsing
import unitRoutes from './routes/unitRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import authRoutes from './routes/authRoutes.js';

app.use(express.json());

import path from 'path';
// Serve uploaded files statically
app.use('/uploads', express.static(path.join(process.cwd(), 'public/uploads'), {
    setHeaders: (res) => {
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        res.setHeader('Access-Control-Allow-Origin', '*');
    }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/units', unitRoutes);
app.use('/api/leads', leadRoutes);

// Basic Route
app.get('/', (req, res) => {
    res.json({ message: 'Satark 2.0 API is running', env: config.nodeEnv });
});

export default app;
