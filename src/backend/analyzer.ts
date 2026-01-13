import type { ParsedLog, RootCause, AnalysisResult, IncidentStats } from './types';

/**
 * Analyze parsed logs to identify root cause and generate incident summary.
 * Uses explainable heuristics without machine learning.
 */
export function analyzeLogs(logs: ParsedLog[]): AnalysisResult {
    if (logs.length === 0) {
        return {
            logs: [],
            rootCause: null,
            summary: 'No logs to analyze.',
            stats: createEmptyStats(),
        };
    }

    const stats = calculateStats(logs);
    const rootCause = identifyRootCause(logs);
    const summary = generateSummary(logs, rootCause, stats);

    return {
        logs,
        rootCause,
        summary,
        stats,
    };
}

/**
 * Identify the most likely root cause using heuristics
 */
function identifyRootCause(logs: ParsedLog[]): RootCause | null {
    const errors = logs.filter(log => log.level === 'error');

    if (errors.length === 0) {
        return null;
    }

    // Score each error based on multiple factors
    const scoredErrors = errors.map(error => {
        let score = 0;
        let explanation = '';

        // Factor 1: First error chronologically (highest weight)
        const isFirstError = error === errors[0];
        if (isFirstError) {
            score += 40;
            explanation = 'First error detected in the timeline';
        }

        // Factor 2: Unique vs repeated errors
        const pattern = extractErrorPattern(error.message);
        const similarErrors = errors.filter(e =>
            extractErrorPattern(e.message) === pattern
        );

        if (similarErrors.length === 1) {
            score += 20;
            explanation += (explanation ? ', unique error pattern' : 'Unique error pattern');
        } else if (similarErrors.length > 5) {
            // Repeated errors are likely cascading failures
            score -= 10;
        }

        // Factor 3: Keyword weighting (critical system errors)
        const criticalKeywords = [
            'database', 'db', 'connection', 'timeout', 'network',
            'socket', 'refused', 'unavailable', 'unreachable',
            'authentication', 'auth', 'permission', 'denied'
        ];

        const hasCriticalKeyword = criticalKeywords.some(keyword =>
            error.message.toLowerCase().includes(keyword)
        );

        if (hasCriticalKeyword) {
            score += 25;
            explanation += (explanation ? ', critical system error' : 'Critical system error');
        }

        // Factor 4: Cascading failure detection
        const errorIndex = logs.indexOf(error);
        const subsequentErrors = logs
            .slice(errorIndex + 1, errorIndex + 20)
            .filter(log => log.level === 'error');

        if (subsequentErrors.length > 3) {
            score += 15;
            explanation += (explanation ? ', followed by cascading failures' : 'Followed by cascading failures');
        }

        return {
            log: error,
            score,
            explanation,
        };
    });

    // Find highest scoring error
    const rootCauseCandidate = scoredErrors.reduce((best, current) =>
        current.score > best.score ? current : best
    );

    // Normalize confidence to 0-100
    const maxPossibleScore = 100;
    const confidence = Math.min(100, Math.round((rootCauseCandidate.score / maxPossibleScore) * 100));

    return {
        log: rootCauseCandidate.log,
        confidence,
        explanation: rootCauseCandidate.explanation,
    };
}

/**
 * Extract error pattern for similarity matching
 * Removes timestamps, IDs, and variable data
 */
function extractErrorPattern(message: string): string {
    return message
        .replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z?/g, 'TIMESTAMP')
        .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, 'UUID')
        .replace(/\b\d+\b/g, 'NUM')
        .replace(/\b0x[0-9a-f]+\b/gi, 'HEX')
        .toLowerCase()
        .trim();
}

/**
 * Generate natural language summary of the incident
 */
function generateSummary(
    logs: ParsedLog[],
    rootCause: RootCause | null,
    stats: IncidentStats
): string {
    if (!rootCause) {
        if (stats.warnCount > 0) {
            return `Analyzed ${stats.totalLogs} log entries with ${stats.warnCount} warnings but no errors detected.`;
        }
        return `Analyzed ${stats.totalLogs} log entries with no issues detected.`;
    }

    const timeStr = rootCause.log.timestamp.toISOString().split('T')[1].split('.')[0];
    const serviceStr = rootCause.log.service ? ` in service "${rootCause.log.service}"` : '';

    let summary = `Incident started at ${timeStr}${serviceStr}. `;
    summary += `Root cause identified with ${rootCause.confidence}% confidence: `;
    summary += `${rootCause.log.message.substring(0, 100)}`;

    if (stats.errorCount > 1) {
        summary += `. This triggered ${stats.errorCount - 1} cascading error(s).`;
    }

    return summary;
}

/**
 * Calculate incident statistics
 */
function calculateStats(logs: ParsedLog[]): IncidentStats {
    const errorCount = logs.filter(l => l.level === 'error').length;
    const warnCount = logs.filter(l => l.level === 'warn').length;
    const infoCount = logs.filter(l => l.level === 'info').length;

    const timestamps = logs.map(l => l.timestamp.getTime());
    const incidentStart = new Date(Math.min(...timestamps));
    const incidentEnd = new Date(Math.max(...timestamps));
    const duration = incidentEnd.getTime() - incidentStart.getTime();

    const services = [...new Set(logs.map(l => l.service).filter(Boolean) as string[])];

    return {
        totalLogs: logs.length,
        errorCount,
        warnCount,
        infoCount,
        incidentStart,
        incidentEnd,
        duration,
        affectedServices: services,
    };
}

/**
 * Create empty stats object
 */
function createEmptyStats(): IncidentStats {
    const now = new Date();
    return {
        totalLogs: 0,
        errorCount: 0,
        warnCount: 0,
        infoCount: 0,
        incidentStart: now,
        incidentEnd: now,
        duration: 0,
        affectedServices: [],
    };
}
