import { useState, useRef } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface LogInputProps {
    onAnalyze: (logs: string) => void;
    isLoading?: boolean;
}

export function LogInput({ onAnalyze, isLoading }: LogInputProps) {
    const [logText, setLogText] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const content = event.target?.result as string;
                setLogText(content);
            };
            reader.readAsText(file);
        }
    };

    const handleAnalyze = () => {
        if (logText.trim()) {
            onAnalyze(logText);
        }
    };

    return (
        <div className="space-y-4">
            <Textarea
                value={logText}
                onChange={(e) => setLogText(e.target.value)}
                placeholder="Paste application logs here..."
                className="min-h-[320px] font-mono text-sm resize-none bg-background border-border/30 focus-visible:border-border/60 transition-colors"
                disabled={isLoading}
            />

            <div className="flex items-center gap-3">
                <Button
                    onClick={handleAnalyze}
                    disabled={!logText.trim() || isLoading}
                    className="bg-foreground text-background hover:bg-foreground/90 px-6"
                >
                    {isLoading ? "Analyzing..." : "Analyze Logs"}
                </Button>

                <Button
                    variant="ghost"
                    onClick={() => fileInputRef.current?.click()}
                    className="gap-2 text-muted-foreground hover:text-foreground"
                    disabled={isLoading}
                >
                    <Upload className="w-4 h-4" />
                    Upload File
                </Button>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".log,.txt,.json"
                    onChange={handleFileUpload}
                    className="hidden"
                />
            </div>
        </div>
    );
}
