Project Name: ClaimGuard AI (A Glimpse Clone Prototype)
Tech Stack: Next.js (App Router), Node.js, Tailwind CSS (shadcn/ui for clean design), PostgreSQL (Prisma or Drizzle ORM), and LLM API (Gemini/OpenAI).
1. THE PURPOSE OF THIS PROJECT (BUSINESS CONTEXT)
I am building a "Proof of Work" prototype to get hired as a Full-Stack AI Engineer at a Y Combinator startup called Glimpse. Glimpse solves a massive problem for Consumer Packaged Goods (CPG) brands: Retailers (like Walmart or Target) often issue "chargebacks" or "deductions" on invoices, claiming goods were damaged or delivered late. Many of these claims are invalid, but disputing them manually takes too long, so brands lose millions.
This app is an Autonomous AI Deduction Manager. It must allow a user to upload a "Claim PDF," use an LLM to extract the claim details, cross-reference it against a mock database of "Shipping Receipts," and autonomously generate a "Dispute Letter" if the claim is invalid. It must look like a premium, enterprise-grade B2B SaaS dashboard.
2. CORE FEATURES TO BUILD (MVP SCOPE)
The Dashboard: A clean UI showing metrics: "Total Deductions," "Amount Recovered," and a table of "Recent Claims" with statuses (Pending, Investigating, Disputed, Resolved).
PDF Ingestion: A drag-and-drop zone to upload a Retailer Claim PDF (or just a text input simulating PDF extraction for the MVP).
The AI Agent Logic:
Extract data from the claim (Retailer Name, Claim Amount, Reason Code e.g., "Shortage").
Query the PostgreSQL database to check the actual "Shipping Record" for that order.
Use the LLM to compare the Claim vs. the Shipping Record.
If the shipping record shows all items were delivered, the AI flags it as "Invalid" and drafts a formal, legal-style email to the retailer disputing the charge.
Dispute Review UI: A page where the human user can review the AI's findings, read the generated email, and click "Approve & Send."
3. DATABASE SCHEMA (PostgreSQL)
Create a schema with these primary models:
Claim: id, retailerName, orderId, claimAmount, reason, status (Pending, Disputed, Valid), aiConfidenceScore.
ShippingRecord: id, orderId, itemsShipped, itemsDelivered, proofOfDeliveryUrl.
DisputeDraft: id, claimId, generatedEmailText, isApproved.
4. UI / UX GUIDELINES
Use a professional, financial SaaS color palette (Deep Navy, Slate Grays, Crisp White, and Emerald Green for positive numbers).
Use shadcn/ui components for the Data Tables, Badges (for status), and Cards.
The UI should feel incredibly fast and data-dense, just like Stripe or Shopify.
5. STEP-BY-STEP EXECUTION PLAN (Please execute these in order):
Step 1: Scaffold the Next.js project and set up Tailwind + shadcn.
Step 2: Set up the database schema and seed it with 3 fake "Shipping Records" so the AI has data to check against.
Step 3: Build the main Dashboard UI layout.
Step 4: Build the API route that takes a mock Claim description, queries the DB, sends the prompt to the LLM (acting as the AI Agent), and returns the JSON analysis and drafted email.
Step 5: Build the "Review Dispute" UI page where the user can see the AI's reasoning and the drafted email.
