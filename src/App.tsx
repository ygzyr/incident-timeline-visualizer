import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { LogInput } from "@/components/LogInput";
import { SummaryPanel } from "@/components/SummaryPanel";
import { Timeline, type LogEvent } from "@/components/Timeline";

interface ParsedLog {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  service?: string;
  message: string;
  raw: string;
}

interface BackendAnalysisResult {
  logs: ParsedLog[];
  rootCause: {
    log: ParsedLog;
    confidence: number;
    explanation: string;
  } | null;
  summary: string;
  stats: {
    totalLogs: number;
    errorCount: number;
    warnCount: number;
    infoCount: number;
    incidentStart: string;
    incidentEnd: string;
    duration: number;
    affectedServices: string[];
  };
}

export default function App() {
  const [analysisResult, setAnalysisResult] = useState<BackendAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Apply dark class to HTML element
    document.documentElement.classList.add('dark');

    return () => {
      document.documentElement.classList.remove('dark');
    };
  }, []);

  const handleAnalyze = async (logs: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ logs }),
      });

      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.statusText}`);
      }

      const result: BackendAnalysisResult = await response.json();
      setAnalysisResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze logs');
      console.error('Analysis error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const mapLogsToEvents = (logs: ParsedLog[], rootCause: BackendAnalysisResult['rootCause']): LogEvent[] => {
    return logs.map((log, index) => ({
      id: `${index}`,
      timestamp: log.timestamp, // Keep raw or format if needed
      level: log.level,
      message: log.message,
      service: log.service,
      isRootCause: rootCause?.log.timestamp === log.timestamp && rootCause?.log.message === log.message
    }));
  };

  const formatStartTime = (isoString?: string) => {
    if (!isoString) return "-";
    return new Date(isoString).toLocaleString('en-US', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false
    }).replace(',', '');
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Header />

      <main className="container mx-auto px-8 py-10">
        <div className="max-w-5xl mx-auto space-y-8">
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}

          <LogInput onAnalyze={handleAnalyze} isLoading={isLoading} />

          {analysisResult && (
            <>
              <SummaryPanel
                startTime={formatStartTime(analysisResult.stats.incidentStart)}
                rootCause={analysisResult.rootCause?.explanation || "No root cause detected"}
                errorCount={analysisResult.stats.errorCount}
                explanation={analysisResult.summary}
              />

              <Timeline events={mapLogsToEvents(analysisResult.logs, analysisResult.rootCause)} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
