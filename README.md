# 🌌 NEXUS Workspace

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE.md)

**Precision-engineered productivity at the speed of thought.**

NEXUS is an all-in-one performance framework designed for professionals. It integrates markdown notebooks, agile roadmap logs, priority matrices, and interactive Pomodoro focus chambers into a single, unified, dark glassmorphic workspace.

---

## ✨ Core Features

*   **📊 Dynamic Dashboard:** Real-time velocity charts, productivity scoring, and AI-driven focus recommendations.
*   **📝 Smart Notes:** Dual-panel Markdown editor with live rendering, tag indexing, and AI-powered executive summarization.
*   **✅ Agile Roadmap:** Comprehensive task management with status tracking (Pending, In Progress, Completed) and category filtering.
*   **🎯 Eisenhower Matrix:** A beautiful four-quadrant board to organize tasks by urgency and importance (Do Now, Schedule, Delegate, Eliminate).
*   **⏲️ Pomodoro Focus Chamber:** High-fidelity timer with focus and break modes, task binding, and synthetic audio notifications.
*   **🔐 Secure Identity:** Local and server-side authentication with guest access provisioners and persistent workspace statistics.
*   **🎨 Glassmorphic UI:** Modern aesthetic utilizing transparency, blur, and vibrant accents for a focused environment.

---

## 🛠️ Tech Stack

*   **Frontend:** React 18 + TypeScript
*   **Build Tool:** Vite
*   **Styling:** Tailwind CSS
*   **Animations:** Motion (Framer Motion)
*   **Icons:** Lucide React
*   **API Communication:** Fetch API with Bearer Token Auth
*   **Backend:** Node.js/Express (Expected implementation for `/api` routes)

---

## 📂 Project Structure

```text
NEXUS_Smart_Note_Taking_Productivity_Management_System/
├── src/
│   ├── components/
│   │   ├── HomeModule.tsx        # 🏠 Landing page & interactive demo
│   │   ├── Dashboard.tsx         # 📈 Performance metrics & AI advice
│   │   ├── NotesModule.tsx       # 📓 Markdown editor & AI summary
│   │   ├── TasksModule.tsx       # 📋 Task management center
│   │   ├── EisenhowerModule.tsx  # 🎯 2x2 Priority matrix
│   │   ├── PomodoroModule.tsx    # ⏳ Focus timer & task binding
│   │   └── ProfileModule.tsx     # 👤 Auth & User workspace settings
│   ├── types/
│   │   └── index.ts              # 🏷️ TypeScript interfaces
│   ├── App.tsx                   # 🚀 Main application shell & router
│   └── main.tsx                  # 📍 Entry point
├── public/                       # 🖼️ Static assets
├── vite.config.ts                # ⚙️ Vite & HMR configuration
├── tailwind.config.js            # 🎨 Tailwind theme & colors
└── metadata.json                 # 📝 App metadata
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Steps

1. **Clone the repository:**
   ```bash
   git clone bikram73/NEXUS_Smart_Note_Taking_Productivity_Management_System
   cd NEXUS_Smart_Note_Taking_Productivity_Management_System
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```
---

## 📖 Usage Guide

*   **Gateway Access:** Start with the **Instant Guest Access** to explore the UI with local sandbox data. Sign up for a permanent account to sync data across devices.
*   **Contextual Notes:** Use the Markdown editor to draft plans. Click the ✨ Sparkles icon to let the AI summarize your notes into actionable tasks.
*   **The Matrix:** Drag and drop (planned) or categorize tasks into the Eisenhower quadrants to visualize what truly needs your attention.
*   **Focus Cycles:** Select a task from your Roadmap and bind it to the **Pomodoro Timer**. The timer will notify you with synthetic audio cues when a cycle completes.
*   **Performance Tracking:** Visit the **Dashboard** to see your productivity velocity—a calculation of tasks completed versus time spent in deep focus.

---

## 🗺️ Roadmap

- [ ] **Multi-user Collaboration:** Live editing on shared notebooks.
- [ ] **Mobile Native Sync:** Dedicated iOS/Android wrappers using Capacitor.
- [ ] **Custom Themes:** User-definable glassmorphic accent colors.
- [ ] **Third-party Integrations:** Syncing with GitHub Issues and Google Calendar.
- [ ] **Voice Commands:** AI-driven task entry via voice-to-text.

---

## 🧠 AI Integration

NEXUS utilizes the **Gemini API** (Server-Side) to provide:
*   **Executive Summaries:** Extracts key themes and high-level milestones from complex markdown files.
*   **Action Item Extraction:** Automatically detects potential tasks within your notes and offers to add them to your Roadmap.
*   **Workflow Triage:** Evaluates task priority, due dates, and your current energy levels to suggest the next best activity.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE.md).

© 2026 NEXUS Productivity Suite. Built with precision and dark glassmorphic engineering.