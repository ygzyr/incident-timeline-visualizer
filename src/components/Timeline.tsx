import { AlertCircle, AlertTriangle, Circle, Zap } from "lucide-react";

export interface LogEvent {
    id: string;
    timestamp: string;
    level: "info" | "warn" | "error";
    message: string;
    service?: string;
    isRootCause?: boolean;
}

interface TimelineProps {
    events: LogEvent[];
}

export function Timeline({ events }: TimelineProps) {
    const getEventIcon = (level: string) => {
        switch (level) {
            case "error":
                return <AlertCircle className="w-3.5 h-3.5" />;
            case "warn":
                return <AlertTriangle className="w-3.5 h-3.5" />;
            default:
                return <Circle className="w-3.5 h-3.5" />;
        }
    };

    const getEventColor = (level: string, isRootCause?: boolean) => {
        if (isRootCause) {
            return {
                border: "border-l-amber-500",
                bg: "bg-amber-500/5",
                text: "text-amber-400",
                dot: "bg-amber-500"
            };
        }

        switch (level) {
            case "error":
                return {
                    border: "border-l-red-500/40",
                    bg: "bg-red-500/5",
                    text: "text-red-400",
                    dot: "bg-red-500/60"
                };
            case "warn":
                return {
                    border: "border-l-amber-500/40",
                    bg: "bg-amber-500/5",
                    text: "text-amber-400",
                    dot: "bg-amber-500/60"
                };
            default:
                return {
                    border: "border-l-border/40",
                    bg: "bg-transparent",
                    text: "text-muted-foreground",
                    dot: "bg-border"
                };
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground/70">
                <Zap className="w-4 h-4" />
                <span>Timeline</span>
            </div>

            <div className="relative space-y-0">
                {/* Vertical line */}
                <div className="absolute left-[7px] top-0 bottom-0 w-px bg-border/20" />

                {events.map((event, index) => {
                    const colors = getEventColor(event.level, event.isRootCause);

                    return (
                        <div key={event.id} className={`relative pl-8 pb-6 ${index === events.length - 1 ? 'pb-0' : ''}`}>
                            {/* Timeline dot */}
                            <div
                                className={`absolute left-0 top-[6px] w-4 h-4 rounded-full ${colors.dot} flex items-center justify-center ring-4 ring-background`}
                            >
                                {event.isRootCause && (
                                    <Zap className="w-2.5 h-2.5 text-background fill-background" />
                                )}
                            </div>

                            {/* Event content */}
                            <div className={`border-l-2 ${colors.border} ${colors.bg} pl-4 py-3 rounded-sm`}>
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="font-mono text-xs text-muted-foreground/70">
                                        {event.timestamp}
                                    </span>
                                    <span className={`text-xs uppercase tracking-wider ${colors.text}`}>
                                        {event.level}
                                    </span>
                                    {event.service && (
                                        <span className="text-xs text-muted-foreground/50">
                                            {event.service}
                                        </span>
                                    )}
                                    {event.isRootCause && (
                                        <span className="ml-auto text-xs text-amber-400/80 uppercase tracking-wider">
                                            Root Cause
                                        </span>
                                    )}
                                </div>
                                <div className="font-mono text-sm text-foreground/85 leading-relaxed">
                                    {event.message}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
