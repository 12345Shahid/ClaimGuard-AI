# ClaimGuard-AI (Insurance Deduction Analyzer)

An AI-powered insurance claim dashboard built to autonomously analyze, validate, and categorize claim deductions. By leveraging Google Gemini 3.5 Flash and Supabase, it extracts key data from claims and assigns confidence scores to help human operators dispute invalid deductions faster.

## 🎯 Purpose
To streamline the insurance claims review process. ClaimGuard-AI replaces manual chart reviews by identifying valid vs. disputed deductions, recovering lost revenue for healthcare providers and vendors.

## 📸 Architecture & Workflow

```mermaid
flowchart TD
    U[User/Admin] -->|View/Submit Claims| UI[Next.js Dashboard]
    UI -->|API Request| API[Next.js API Route]
    
    subgraph AI Pipeline
        API -->|Send Claim Text| LLM[Gemini 3.5 Flash]
        LLM -->|Extract & Validate| API
    end
    
    API -->|Save Analysis| DB[(Supabase PostgreSQL)]
    DB -->|Real-time Updates| UI
```

## ✨ Features
*   **Gemini AI Validation:** Automatically parses claim reasons and compares them against logic to flag disputes.
*   **Confidence Scoring:** Each AI decision includes a confidence score (0-100%).
*   **Metric Dashboard:** Clean, glassmorphism UI tracking Total Deductions, Recovered Amounts, and Active Disputes.
*   **Status Workflow:** Claims move through Pending, Investigating, Disputed, Resolved, and Valid states.

## 🛠️ Tech Stack
*   **Framework:** Next.js (App Router)
*   **UI/Styling:** React, TailwindCSS v4, shadcn/ui
*   **AI Engine:** Google Gemini SDK (`@google/generative-ai`)
*   **Database:** Supabase (PostgreSQL)

## ⚙️ Setup & Installation

### Prerequisites
*   Node.js (v18+)
*   A [Google Gemini API Key](https://aistudio.google.com/)
*   A [Supabase](https://supabase.com/) project

### 1. Clone the repository
```bash
git clone https://github.com/12345Shahid/ClaimGuard-AI.git
cd ClaimGuard-AI
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env.local` and configure it:
```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Your Google Gemini API Key. |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`| Your Supabase public Anon key. |

### 4. Database Setup
Run the SQL scripts located in the `SQL/` directory in your Supabase SQL Editor to create the required `claims` table.

### 5. Run the Application
```bash
npm run dev
```
Open `http://localhost:3000` to access the Dashboard.

## ⚠️ Known Limitations
*   **Authentication:** Currently lacks a provider login system.
*   **API Costs:** Extensive claim analysis will consume Gemini API quota.

## 🔮 Future Improvements
*   [ ] Integrate NextAuth for role-based access control.
*   [ ] Add bulk CSV upload for batch claim analysis.

---
*Created by [Shahid](https://github.com/12345Shahid)*
