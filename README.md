# Incident Timeline Visualizer

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.org/)

> **Production-grade root cause analysis for incident logs**

A full-stack web application that ingests raw application logs and produces a clear, visual timeline of an incident, automatically identifying the root cause and distinguishing it from cascading failures.

Built for SRE engineers, backend engineers, and anyone who needs to answer one critical question during a production incident:

**"What actually broke first?"**

---

## 🎯 The Problem

Production incidents are noisy. When something breaks, you don't get one error—you get hundreds. Database timeouts trigger API failures. API failures trigger cache misses. Cache misses trigger more API failures. Within seconds, your logs are flooded with cascading errors that all *look* equally critical.

**The challenge:** Finding the actual root cause in a sea of symptoms.

**The solution:** Automated root cause analysis using explainable heuristics.

---

## ✨ What This Tool Does

Incident Timeline Visualizer analyzes your logs and:

1. **Parses** logs from multiple formats (plain text, JSON)
2. **Identifies** the most likely root cause using explainable heuristics
3. **Visualizes** the incident timeline with color-coded events
4. **Highlights** the root cause so it's obvious within 2 seconds
5. **Explains** its reasoning with confidence scores

No machine learning. No black boxes. Just clear, testable logic that you can trust at 3 AM.

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Clone the repository
git clone https://github.com/ygzyr/incident-timeline-visualizer.git
cd incident-timeline-visualizer

# Install dependencies
npm install
```

### Running the Application

```bash
# Start both frontend and backend
npm run dev:all

# Or run them separately:
# Terminal 1 - Backend API
npm run dev:backend

# Terminal 2 - Frontend
npm run dev
```

The application will be available at `http://localhost:5173`

---

## 📊 Example Usage

### Input Logs (Plain Text)

```
2024-01-13T14:32:05Z INFO [api] Application started successfully
2024-01-13T14:32:10Z INFO [api] Received request GET /users/123
2024-01-13T14:32:11Z ERROR [database] Connection timeout after 5000ms
2024-01-13T14:32:12Z ERROR [api] Failed to fetch user data: database unavailable
2024-01-13T14:32:12Z ERROR [api] Request failed with status 500
2024-01-13T14:32:14Z ERROR [api] Failed to fetch user data: database unavailable
2024-01-13T14:32:14Z ERROR [api] Request failed with status 500
```

### Input Logs (JSON)

```json
{"timestamp":"2024-01-13T14:32:11Z","level":"error","service":"database","message":"Connection timeout after 5000ms"}
{"timestamp":"2024-01-13T14:32:12Z","level":"error","service":"api","message":"Failed to fetch user data: database unavailable"}
```

### Output

The tool will:
- Identify `[database] Connection timeout` as the **root cause** (85% confidence)
- Mark it visually with a red border and "ROOT CAUSE" badge
- Explain: *"First error detected in the timeline, critical system error, followed by cascading failures"*
- Show that 4 subsequent API errors were cascading failures

---

## 🧠 How Root Cause Detection Works

The analyzer uses **explainable heuristics** to score each error:

### 1. First Error Detection (40 points)
The chronologically first error gets the highest base score. In most incidents, the first thing to break is the root cause.

### 2. Pattern Analysis (20 points)
Unique errors score higher than repeated errors. Repeated errors are often cascading failures.

### 3. Keyword Weighting (25 points)
Errors containing critical keywords are prioritized:
- `database`, `connection`, `timeout`
- `network`, `socket`, `refused`
- `authentication`, `permission`, `denied`

### 4. Cascading Failure Detection (15 points)
Errors followed by a spike in related errors are likely root causes.

### Confidence Score
The final score is normalized to 0-100% confidence. Higher confidence means stronger evidence.

**Why this approach?**
- ✅ Explainable: You can see exactly why something was identified as root cause
- ✅ Testable: Each heuristic can be unit tested
- ✅ Debuggable: No black box ML models
- ✅ Reliable: Works consistently without training data

---

## 🏗️ Architecture

### Tech Stack

**Frontend:**
- React 19 with TypeScript
- Tailwind CSS for styling
- Vite for build tooling

**Backend:**
- Node.js with Express
- TypeScript
- In-memory processing (stateless)

**Testing:**
- Vitest for unit tests

### Project Structure

```
incident-timeline-visualizer/
├── src/
│   ├── backend/
│   │   ├── types.ts          # Type definitions
│   │   ├── parser.ts         # Log parsing logic
│   │   ├── analyzer.ts       # Root cause detection
│   │   └── api.ts            # Express API server
│   │
│   ├── components/
│   │   ├── LogInput.tsx      # Log input interface
│   │   ├── SummaryPanel.tsx  # Incident summary
│   │   ├── Timeline.tsx      # Timeline container
│   │   ├── TimelineEvent.tsx # Individual log events
│   │   └── Filters.tsx       # Log level filters
│   │
│   ├── App.tsx               # Main application
│   └── index.css             # Global styles
│
├── tests/
│   ├── parser.test.ts        # Parser unit tests
│   ├── analyzer.test.ts      # Analyzer unit tests
│   ├── sample-logs.txt       # Sample plain text logs
│   └── sample-logs.json      # Sample JSON logs
│
└── package.json
```

### Data Flow

```
User Input → Parser → Analyzer → API → Frontend → Visualization
```

1. User pastes logs or uploads a file
2. **Parser** normalizes logs into structured format
3. **Analyzer** identifies root cause using heuristics
4. **API** returns analysis result
5. **Frontend** renders timeline with visual highlights

---

## 🧪 Testing

### Run Unit Tests

```bash
npm test
```

### Test Coverage

- ✅ Plain text log parsing
- ✅ JSON log parsing (JSONL)
- ✅ Mixed format handling
- ✅ Malformed log resilience
- ✅ Root cause detection algorithms
- ✅ Statistics calculation
- ✅ Edge cases (empty logs, single error, etc.)

### Manual Testing

Sample log files are provided in `tests/`:
- `sample-logs.txt` - Plain text format
- `sample-logs.json` - JSON format

---

## 🎨 UI/UX Design

### Design Principles

1. **Root cause must be obvious in under 2 seconds**
   - Large "ROOT CAUSE" badge
   - Red border with pulse animation
   - Prominent placement in summary panel

2. **Clean, minimal interface**
   - Dark theme (easier on eyes during incidents)
   - Monospace fonts for log content
   - No unnecessary animations or clutter

3. **Feels like an internal tool**
   - Professional, not flashy
   - Information-dense but scannable
   - Built for 3 AM incident response

### Color System

- **Info logs:** Gray (`#6b7280`)
- **Warnings:** Amber (`#f59e0b`)
- **Errors:** Red (`#ef4444`)
- **Root Cause:** Dark Red (`#dc2626`) with pulse

---

## 💼 Skills Demonstrated

This project showcases:

### Backend Engineering
- Log parsing with regex and JSON handling
- Error-resilient data processing
- RESTful API design
- TypeScript type safety

### SRE Mindset
- Understanding of incident response workflows
- Root cause analysis methodology
- System thinking (cascading failures)
- Production debugging patterns

### Frontend Development
- React component architecture
- State management
- Responsive UI design
- Tailwind CSS styling

### Software Engineering
- Clean code organization
- Comprehensive unit testing
- Clear separation of concerns
- Professional documentation

---

## 🚫 Non-Goals

This is an MVP focused on core functionality. Intentionally **not** included:

- ❌ Authentication / user management
- ❌ Real-time log streaming
- ❌ Distributed tracing integration
- ❌ Cloud provider integrations
- ❌ Machine learning models
- ❌ Log storage / persistence

---

## 📝 Future Enhancements

Potential improvements for v2:

- **Log export:** Download analyzed timeline as PDF/JSON
- **Regex filters:** Custom pattern matching
- **Time range selection:** Focus on specific time windows
- **Service dependency graph:** Visualize service relationships
- **Comparison mode:** Compare multiple incidents side-by-side

---

## 🤝 Contributing

This is a portfolio project, but feedback and suggestions are welcome!

---

## 📄 License

MIT License - feel free to use this code for learning or portfolio purposes.

---

## 👨‍💻 Author

Built as a demonstration of production engineering skills for SRE and backend engineering roles.

**Key takeaway:** This tool represents the kind of internal tooling that makes incident response faster and more reliable. It's built with the same care and attention to detail you'd expect from production infrastructure.

---

## 🔗 Links

- [GitHub Repository](https://github.com/ygzyr/incident-timeline-visualizer)

---

*Built for engineers who debug production at 3 AM* 🔥
