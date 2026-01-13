import { describe, it, expect } from 'vitest';
import { parseLogs } from '../src/backend/parser';

describe('Log Parser', () => {
    describe('Plain Text Parsing', () => {
        it('should parse ISO timestamp with level and service', () => {
            const log = '2024-01-13T14:32:11Z ERROR [database] Connection timeout';
            const result = parseLogs(log);

            expect(result).toHaveLength(1);
            expect(result[0].level).toBe('error');
            expect(result[0].service).toBe('database');
            expect(result[0].message).toBe('Connection timeout');
        });

        it('should parse logs without service', () => {
            const log = '2024-01-13T14:32:11Z WARN High memory usage detected';
            const result = parseLogs(log);

            expect(result).toHaveLength(1);
            expect(result[0].level).toBe('warn');
            expect(result[0].service).toBeUndefined();
            expect(result[0].message).toBe('High memory usage detected');
        });

        it('should normalize log levels', () => {
            const logs = `
2024-01-13T14:32:11Z ERR Test error
2024-01-13T14:32:12Z WARNING Test warning
2024-01-13T14:32:13Z INFO Test info
      `.trim();

            const result = parseLogs(logs);

            expect(result).toHaveLength(3);
            expect(result[0].level).toBe('error');
            expect(result[1].level).toBe('warn');
            expect(result[2].level).toBe('info');
        });
    });

    describe('JSON Parsing', () => {
        it('should parse JSON logs', () => {
            const log = '{"timestamp":"2024-01-13T14:32:11Z","level":"error","service":"api","message":"Request failed"}';
            const result = parseLogs(log);

            expect(result).toHaveLength(1);
            expect(result[0].level).toBe('error');
            expect(result[0].service).toBe('api');
            expect(result[0].message).toBe('Request failed');
        });

        it('should handle alternative JSON field names', () => {
            const log = '{"time":"2024-01-13T14:32:11Z","severity":"error","component":"cache","msg":"Cache miss"}';
            const result = parseLogs(log);

            expect(result).toHaveLength(1);
            expect(result[0].level).toBe('error');
            expect(result[0].service).toBe('cache');
            expect(result[0].message).toBe('Cache miss');
        });
    });

    describe('Mixed Format Parsing', () => {
        it('should parse mixed plain text and JSON logs', () => {
            const logs = `
2024-01-13T14:32:11Z ERROR [database] Connection timeout
{"timestamp":"2024-01-13T14:32:12Z","level":"error","service":"api","message":"Request failed"}
2024-01-13T14:32:13Z WARN Retrying connection
      `.trim();

            const result = parseLogs(logs);

            expect(result).toHaveLength(3);
            expect(result[0].service).toBe('database');
            expect(result[1].service).toBe('api');
            expect(result[2].level).toBe('warn');
        });
    });

    describe('Error Handling', () => {
        it('should skip malformed lines gracefully', () => {
            const logs = `
2024-01-13T14:32:11Z ERROR Valid log
This is not a valid log line
{"invalid": "json without required fields"}
2024-01-13T14:32:13Z INFO Another valid log
      `.trim();

            const result = parseLogs(logs);

            expect(result).toHaveLength(2);
            expect(result[0].message).toBe('Valid log');
            expect(result[1].message).toBe('Another valid log');
        });

        it('should handle empty input', () => {
            const result = parseLogs('');
            expect(result).toHaveLength(0);
        });

        it('should handle whitespace-only input', () => {
            const result = parseLogs('   \n\n   ');
            expect(result).toHaveLength(0);
        });
    });

    describe('Timestamp Sorting', () => {
        it('should sort logs by timestamp', () => {
            const logs = `
2024-01-13T14:32:13Z INFO Third
2024-01-13T14:32:11Z ERROR First
2024-01-13T14:32:12Z WARN Second
      `.trim();

            const result = parseLogs(logs);

            expect(result).toHaveLength(3);
            expect(result[0].message).toBe('First');
            expect(result[1].message).toBe('Second');
            expect(result[2].message).toBe('Third');
        });
    });
});
