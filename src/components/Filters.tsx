import React from 'react';

interface FiltersProps {
    activeFilters: Set<string>;
    onFilterChange: (level: string) => void;
    stats: {
        errorCount: number;
        warnCount: number;
        infoCount: number;
    };
}

export const Filters: React.FC<FiltersProps> = ({ activeFilters, onFilterChange, stats }) => {
    const filters = [
        { level: 'error', label: 'ERROR', color: 'text-red-400', count: stats.errorCount },
        { level: 'warn', label: 'WARN', color: 'text-amber-400', count: stats.warnCount },
        { level: 'info', label: 'INFO', color: 'text-blue-400', count: stats.infoCount },
    ];

    return (
        <div className="bg-zinc-900/50 border border-zinc-800 rounded">
            <div className="px-3 py-2 border-b border-zinc-800 bg-zinc-900/50">
                <h3 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Filters</h3>
            </div>

            <div className="p-2 space-y-1">
                {filters.map(({ level, label, color, count }) => (
                    <label
                        key={level}
                        className="flex items-center gap-2 cursor-pointer hover:bg-zinc-800 rounded px-2 py-1.5 transition-colors"
                    >
                        <input
                            type="checkbox"
                            checked={activeFilters.has(level)}
                            onChange={() => onFilterChange(level)}
                            className="w-3.5 h-3.5 rounded border-zinc-600 bg-zinc-800 text-indigo-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                        />
                        <span className={`text-xs font-mono flex-1 ${activeFilters.has(level) ? 'text-zinc-300' : 'text-zinc-500'}`}>
                            {label}
                        </span>
                        <span className={`text-xs font-mono ${count > 0 ? color : 'text-zinc-600'}`}>
                            {count}
                        </span>
                    </label>
                ))}
            </div>

            <div className="px-3 py-2 border-t border-zinc-800 bg-zinc-900/50">
                <h3 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Legend</h3>
            </div>
            <div className="p-3 space-y-2">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    <span className="text-xs text-zinc-400">Root Cause</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                    <span className="text-xs text-zinc-400">Inc. Start</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full border border-zinc-600"></div>
                    <span className="text-xs text-zinc-400">Event</span>
                </div>
            </div>
        </div>
    );
};
