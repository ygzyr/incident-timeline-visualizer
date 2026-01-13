import React from 'react';

interface ParsedLog {
    timestamp: string;
    level: 'info' | 'warn' | 'error';
    service?: string;
    message: string;
    raw: string;
}

interface TimelineEventProps {
    log: ParsedLog;
    isRootCause: boolean;
    isFirstError: boolean;
}

export const TimelineEvent: React.FC<TimelineEventProps> = ({ log, isRootCause, isFirstError }) => {
    const formatTime = (timestamp: string) => {
        return new Date(timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            fractionalSecondDigits: 3,
            hour12: false,
        });
    };

    const getStyles = () => {
        if (isRootCause) return {
            row: 'bg-red-950/10 border-l-2 border-l-red-500',
            time: 'text-red-300',
            msg: 'text-red-200'
        };
        if (isFirstError) return {
            row: 'bg-indigo-950/10 border-l-2 border-l-indigo-500',
            time: 'text-indigo-300',
            msg: 'text-indigo-200'
        };

        switch (log.level) {
            case 'error':
                return {
                    row: 'hover:bg-red-500/5 border-l-2 border-l-red-900',
                    time: 'text-red-400',
                    msg: 'text-zinc-300'
                };
            case 'warn':
                return {
                    row: 'hover:bg-amber-500/5 border-l-2 border-l-amber-900',
                    time: 'text-amber-400',
                    msg: 'text-zinc-300'
                };
            default:
                return {
                    row: 'hover:bg-zinc-800/30 border-l-2 border-l-transparent',
                    time: 'text-zinc-500',
                    msg: 'text-zinc-400'
                };
        }
    };

    const styles = getStyles();

    return (
        <div className={`p-2 font-mono text-xs border-b border-zinc-800/50 flex gap-4 items-start ${styles.row}`}>
            <div className={`shrink-0 w-24 tabular-nums ${styles.time}`}>
                {formatTime(log.timestamp)}
            </div>

            <div className="shrink-0 w-16">
                {log.level === 'error' && <span className="text-red-500 font-bold">ERROR</span>}
                {log.level === 'warn' && <span className="text-amber-500 font-bold">WARN</span>}
                {log.level === 'info' && <span className="text-blue-500 font-bold">INFO</span>}
            </div>

            <div className="shrink-0 w-24">
                {log.service && (
                    <span className="text-zinc-500 bg-zinc-900 px-1 rounded border border-zinc-800">
                        {log.service}
                    </span>
                )}
            </div>

            <div className={`flex-1 break-all ${styles.msg}`}>
                {log.message}
            </div>

            <div className="shrink-0 w-24 text-right">
                {isRootCause && (
                    <span className="bg-red-900 text-red-200 px-1.5 py-0.5 rounded text-[10px] font-bold">ROOT CAUSE</span>
                )}
                {isFirstError && !isRootCause && (
                    <span className="bg-indigo-900 text-indigo-200 px-1.5 py-0.5 rounded text-[10px] font-bold">TRIGGER</span>
                )}
            </div>
        </div>
    );
};
