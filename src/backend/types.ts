export type LogLevel = 'info' | 'warn' | 'error';

export interface ParsedLog {
    timestamp: Date;
    level: LogLevel;
    service?: string;
    message: string;
    raw: string;
}

export interface RootCause {
    log: ParsedLog;
    confidence: number; // 0-100
    explanation: string;
}

export interface IncidentStats {
    totalLogs: number;
    errorCount: number;
    warnCount: number;
    infoCount: number;
    incidentStart: Date;
    incidentEnd: Date;
    duration: number; // milliseconds
    affectedServices: string[];
}

export interface AnalysisResult {
    logs: ParsedLog[];
    rootCause: RootCause | null;
    summary: string;
    stats: IncidentStats;
}

export interface AnalyzeRequest {
    logs: string;
}
