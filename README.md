# 🌌 NEXUS Workspace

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

- **Frontend:** [React 18](https://reactjs.org/) + [TypeScript](https://www.typescriptlang.org/)
 **Build Tool:** [Vite](https://vitejs.dev/)
 **Styling:** [Tailwind CSS](https://tailwindcss.com/)
 **Animations:** [Motion (Framer Motion)](https://motion.dev/)
 **Icons:** [Lucide React](https://lucide.dev/)
 **API Communication:** Fetch API with Bearer Token Auth
 **Backend (Expected):** Node.js/Express (compatible with `/api` routes defined in the frontend)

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
   git clone <repository-url>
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

4. **Access the app:**
   Open your browser and navigate to `http://localhost:5173`.

---

## 🧠 AI Integration

NEXUS utilizes the **Gemini API** (Server-Side) to provide:
- **Executive Summaries:** Automatically extract key points and action items from lengthy notes.
- **Workflow Triage:** Analyzes your current task list to recommend the most impactful item to focus on next.

---

## 📄 License

© 2026 NEXUS Productivity Suite. Built with React and dark glassmorphic engineering.