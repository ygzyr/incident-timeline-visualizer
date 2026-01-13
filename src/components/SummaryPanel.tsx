import { AlertCircle, Clock } from "lucide-react";

interface SummaryPanelProps {
    startTime: string;
    rootCause: string;
    errorCount: number;
    explanation: string;
}

export function SummaryPanel({ startTime, rootCause, errorCount, explanation }: SummaryPanelProps) {
    return (
        <div className="border-l-2 border-amber-500/50 bg-amber-500/5 px-6 py-5 rounded-sm">
            <div className="grid grid-cols-3 gap-8 mb-4">
                <div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground/60 mb-2 uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5" />
                        Incident Start
                    </div>
                    <div className="font-mono text-sm text-foreground/90">{startTime}</div>
                </div>

                <div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground/60 mb-2 uppercase tracking-wider">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Error Count
                    </div>
                    <div className="text-sm text-red-400">{errorCount}</div>
                </div>

                <div>
                    <div className="text-xs text-muted-foreground/60 mb-2 uppercase tracking-wider">Root Cause</div>
                    <div className="font-mono text-sm text-amber-400">{rootCause}</div>
                </div>
            </div>

            <div className="pt-4 border-t border-border/20">
                <div className="text-sm text-foreground/80 leading-relaxed">{explanation}</div>
            </div>
        </div>
    );
}
