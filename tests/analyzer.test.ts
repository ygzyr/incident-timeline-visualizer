import { describe, it, expect } from 'vitest';
import { analyzeLogs } from '../src/backend/analyzer';
import { parseLogs } from '../src/backend/parser';

describe('Incident Analyzer', () => {
    describe('Root Cause Detection', () => {
        it('should identify first error as root cause', () => {
            const logs = `
2024-01-13T14:32:10Z INFO Application started
2024-01-13T14:32:11Z ERROR [database] Connection timeout
2024-01-13T14:32:12Z ERROR [api] Request failed
2024-01-13T14:32:13Z ERROR [api] Request failed
      `.trim();

            const parsed = parseLogs(logs);
            const result = analyzeLogs(parsed);

            expect(result.rootCause).not.toBeNull();
            expect(result.rootCause?.log.service).toBe('database');
            expect(result.rootCause?.log.message).toBe('Connection timeout');
        });

        it('should prioritize unique errors over repeated ones', () => {
            const logs = `
2024-01-13T14:32:10Z ERROR [api] Request failed
2024-01-13T14:32:11Z ERROR [api] Request failed
2024-01-13T14:32:12Z ERROR [api] Request failed
2024-01-13T14:32:13Z ERROR [database] Unique connection error
      `.trim();

            const parsed = parseLogs(logs);
            const result = analyzeLogs(parsed);

            expect(result.rootCause).not.toBeNull();
            // Unique error should score higher despite being later
            expect(result.rootCause?.log.service).toBe('database');
        });

        it('should weight critical keywords higher', () => {
            const logs = `
2024-01-13T14:32:10Z INFO [app] Starting up
2024-01-13T14:32:11Z ERROR [database] Connection refused
2024-01-13T14:32:12Z ERROR [app] Generic error
      `.trim();

            const parsed = parseLogs(logs);
            const result = analyzeLogs(parsed);

            expect(result.rootCause).not.toBeNull();
            // First error with critical keyword should win
            expect(result.rootCause?.log.service).toBe('database');
            expect(result.rootCause?.confidence).toBeGreaterThan(50);
        });

        it('should detect cascading failures', () => {
            const logs = `
2024-01-13T14:32:10Z ERROR [database] Connection timeout
2024-01-13T14:32:11Z ERROR [api] Database unavailable
2024-01-13T14:32:12Z ERROR [api] Database unavailable
2024-01-13T14:32:13Z ERROR [cache] Cache miss
2024-01-13T14:32:14Z ERROR [api] Database unavailable
      `.trim();

            const parsed = parseLogs(logs);
            const result = analyzeLogs(parsed);

            expect(result.rootCause).not.toBeNull();
            expect(result.rootCause?.log.service).toBe('database');
            expect(result.rootCause?.explanation).toContain('cascading');
        });
    });

    describe('Statistics Calculation', () => {
        it('should calculate correct log counts', () => {
            const logs = `
2024-01-13T14:32:10Z INFO Starting
2024-01-13T14:32:11Z INFO Processing
2024-01-13T14:32:12Z WARN High memory
2024-01-13T14:32:13Z ERROR Failed
2024-01-13T14:32:14Z ERROR Failed again
      `.trim();

            const parsed = parseLogs(logs);
            const result = analyzeLogs(parsed);

            expect(result.stats.totalLogs).toBe(5);
            expect(result.stats.errorCount).toBe(2);
            expect(result.stats.warnCount).toBe(1);
            expect(result.stats.infoCount).toBe(2);
        });

        it('should calculate incident duration', () => {
            const logs = `
2024-01-13T14:32:10Z ERROR First
2024-01-13T14:32:15Z ERROR Last
      `.trim();

            const parsed = parseLogs(logs);
            const result = analyzeLogs(parsed);

            expect(result.stats.duration).toBe(5000); // 5 seconds in milliseconds
        });

        it('should identify affected services', () => {
            const logs = `
2024-01-13T14:32:10Z ERROR [database] Error 1
2024-01-13T14:32:11Z ERROR [api] Error 2
2024-01-13T14:32:12Z ERROR [cache] Error 3
2024-01-13T14:32:13Z ERROR [api] Error 4
      `.trim();

            const parsed = parseLogs(logs);
            const result = analyzeLogs(parsed);

            expect(result.stats.affectedServices).toHaveLength(3);
            expect(result.stats.affectedServices).toContain('database');
            expect(result.stats.affectedServices).toContain('api');
            expect(result.stats.affectedServices).toContain('cache');
        });
    });

    describe('Summary Generation', () => {
        it('should generate meaningful summary with root cause', () => {
            const logs = `
2024-01-13T14:32:11Z ERROR [database] Connection timeout
2024-01-13T14:32:12Z ERROR [api] Request failed
      `.trim();

            const parsed = parseLogs(logs);
            const result = analyzeLogs(parsed);

            expect(result.summary).toContain('Root cause');
            expect(result.summary).toContain('database');
            expect(result.summary).toContain('Connection timeout');
        });

        it('should handle logs with no errors', () => {
            const logs = `
2024-01-13T14:32:10Z INFO All good
2024-01-13T14:32:11Z INFO Still good
      `.trim();

            const parsed = parseLogs(logs);
            const result = analyzeLogs(parsed);

            expect(result.rootCause).toBeNull();
            expect(result.summary).toContain('no issues');
        });

        it('should handle warnings without errors', () => {
            const logs = `
2024-01-13T14:32:10Z WARN High memory
2024-01-13T14:32:11Z WARN High CPU
      `.trim();

            const parsed = parseLogs(logs);
            const result = analyzeLogs(parsed);

            expect(result.rootCause).toBeNull();
            expect(result.summary).toContain('warnings');
            expect(result.summary).toContain('no errors');
        });
    });

    describe('Edge Cases', () => {
        it('should handle empty log array', () => {
            const result = analyzeLogs([]);

            expect(result.logs).toHaveLength(0);
            expect(result.rootCause).toBeNull();
            expect(result.stats.totalLogs).toBe(0);
        });

        it('should handle single error log', () => {
            const logs = '2024-01-13T14:32:11Z ERROR Single error';
            const parsed = parseLogs(logs);
            const result = analyzeLogs(parsed);

            expect(result.rootCause).not.toBeNull();
            expect(result.rootCause?.confidence).toBeGreaterThan(0);
        });
    });
});
