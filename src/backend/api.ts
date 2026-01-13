import express from 'express';
import cors from 'cors';
import { parseLogs } from './parser';
import { analyzeLogs } from './analyzer';
import type { AnalyzeRequest } from './types';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.text({ limit: '10mb' }));

/**
 * POST /api/analyze
 * Accepts raw log text and returns analysis result
 */
app.post('/api/analyze', (req, res) => {
    try {
        // Handle both JSON and plain text requests
        const rawLogs = typeof req.body === 'string'
            ? req.body
            : (req.body as AnalyzeRequest).logs;

        if (!rawLogs || typeof rawLogs !== 'string') {
            return res.status(400).json({
                error: 'Invalid request. Expected logs as string.',
            });
        }

        // Parse and analyze
        const parsedLogs = parseLogs(rawLogs);
        const analysis = analyzeLogs(parsedLogs);

        res.json(analysis);
    } catch (error) {
        console.error('Analysis error:', error);
        res.status(500).json({
            error: 'Failed to analyze logs',
            message: error instanceof Error ? error.message : 'Unknown error',
        });
    }
});

/**
 * Health check endpoint
 */
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Backend API running on http://localhost:${PORT}`);
    console.log(`📊 Ready to analyze incident logs`);
});
