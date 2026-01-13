import type { ParsedLog, LogLevel } from './types';

/**
 * Parse raw log text into structured ParsedLog objects.
 * Supports both plain text and JSON log formats.
 * Malformed lines are skipped gracefully.
 */
export function parseLogs(rawLogs: string): ParsedLog[] {
    const lines = rawLogs.split('\n').filter(line => line.trim().length > 0);
    const parsedLogs: ParsedLog[] = [];

    for (const line of lines) {
        try {
            // Try JSON parsing first
            if (line.trim().startsWith('{')) {
                const parsed = parseJsonLog(line);
                if (parsed) {
                    parsedLogs.push(parsed);
                    continue;
                }
            }

            // Fall back to plain text parsing
            const parsed = parsePlainTextLog(line);
            if (parsed) {
                parsedLogs.push(parsed);
            }
        } catch (error) {
            // Skip malformed lines silently
            console.warn('Failed to parse log line:', line.substring(0, 50));
        }
    }

    // Sort by timestamp
    return parsedLogs.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
}

/**
 * Parse JSON log format (JSONL)
 * Expected format: {"timestamp":"...", "level":"...", "service":"...", "message":"..."}
 */
function parseJsonLog(line: string): ParsedLog | null {
    try {
        const obj = JSON.parse(line);

        const timestamp = parseTimestamp(obj.timestamp || obj.time || obj.ts);
        if (!timestamp) return null;

        const level = normalizeLogLevel(obj.level || obj.severity || 'info');
        const message = obj.message || obj.msg || obj.text || '';
        const service = obj.service || obj.component || obj.app;

        return {
            timestamp,
            level,
            service,
            message,
            raw: line,
        };
    } catch {
        return null;
    }
}

/**
 * Parse plain text log format
 * Supports common formats like:
 * - 2024-01-13T14:32:11Z ERROR [database] Connection timeout
 * - [2024-01-13 14:32:11] ERROR database: Connection timeout
 * - 2024-01-13 14:32:11 ERROR Connection timeout
 */
function parsePlainTextLog(line: string): ParsedLog | null {
    // Regex patterns for common log formats
    const patterns = [
        // ISO timestamp with level and optional service
        /^(\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z?)\s+(INFO|WARN|WARNING|ERROR|ERR|FATAL|DEBUG)\s+(?:\[([^\]]+)\]\s+)?(.+)$/i,
        // Bracketed timestamp
        /^\[(\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d{3})?)\]\s+(INFO|WARN|WARNING|ERROR|ERR|FATAL|DEBUG)\s+(?:([^\s:]+):?\s+)?(.+)$/i,
        // Simple format
        /^(\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d{3})?)\s+(INFO|WARN|WARNING|ERROR|ERR|FATAL|DEBUG)\s+(.+)$/i,
    ];

    for (const pattern of patterns) {
        const match = line.match(pattern);
        if (match) {
            const timestamp = parseTimestamp(match[1]);
            if (!timestamp) continue;

            const level = normalizeLogLevel(match[2]);
            const service = match[3] || undefined;
            const message = match[4] || match[3] || '';

            return {
                timestamp,
                level,
                service,
                message,
                raw: line,
            };
        }
    }

    return null;
}

/**
 * Parse various timestamp formats into Date object
 */
function parseTimestamp(ts: string | number | undefined): Date | null {
    if (!ts) return null;

    try {
        // Unix timestamp (seconds or milliseconds)
        if (typeof ts === 'number') {
            const timestamp = ts > 1e12 ? ts : ts * 1000;
            return new Date(timestamp);
        }

        // ISO 8601 or RFC 2822
        const date = new Date(ts);
        if (!isNaN(date.getTime())) {
            return date;
        }
    } catch {
        // Ignore
    }

    return null;
}

/**
 * Normalize log level to standard format
 */
function normalizeLogLevel(level: string): LogLevel {
    const normalized = level.toLowerCase();

    if (normalized.includes('err') || normalized.includes('fatal')) {
        return 'error';
    }

    if (normalized.includes('warn')) {
        return 'warn';
    }

    return 'info';
}
