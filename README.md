

<div align="center">

# 💳 SpendPilot

### Business Expense Management with MCP Integration

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-Enabled-8B5CF6?style=for-the-badge)
![Claude](https://img.shields.io/badge/Claude-Integrated-D97757?style=for-the-badge&logo=anthropic&logoColor=white)

**Track smarter. Spend better. Stay in control.**

[🌐 Live Demo](https://spendpilot-gules-one.vercel.app) |
[💻 Source Code](https://github.com/kashya22/spendpilot)

</div>

---


> Demo credentials and the authenticated MCP URL are provided privately to authorized evaluators.

## Problem Statement

Small and medium-sized businesses often rely on spreadsheets, emails, and manual processes to manage expenses.

These traditional methods can lead to:

- Time-consuming manual data entry
- Inconsistent expense records
- Limited visibility into business spending
- Delayed approval processes
- Difficulty monitoring available budgets

SpendPilot addresses these challenges through a centralized financial workspace with external MCP-based integration.

## Key Features

### Expense Management

- Create, view, edit, and delete expenses
- Categorize business spending
- Approve or reject expense requests
- Search existing expense records
- Track the source of each expense

### Financial Dashboard

- Total expense overview
- Demonstration budget monitoring
- Remaining budget calculation
- Pending approval count
- Category-wise spending visualization
- Automatic data refresh every five seconds

### MCP Integration

- Connect with Claude through a remote MCP server
- Create expenses using natural language
- Retrieve existing expense records
- Generate financial summaries
- Store MCP-created records permanently in the database

### Human-in-the-Loop Workflow

Expenses created through MCP are marked as pending.

Authorized users can review, modify, approve, or reject these expenses through the dashboard.

This ensures that financial decisions remain under human control.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Backend | Next.js API Routes |
| Database | Supabase PostgreSQL |
| Validation | Zod |
| Integration Protocol | Model Context Protocol |
| MCP Server | MCP Handler, MCP SDK |
| External AI Client | Claude |
| Deployment | Vercel |
| Version Control | Git and GitHub |

## System Architecture

```mermaid
flowchart TD
    A[Claude - External AI Client]
    B[Remote MCP Server]
    C[Supabase PostgreSQL]
    D[Next.js Backend API]
    E[SpendPilot Dashboard]
    F[Human Reviewer]

    A -->|MCP Tool Calls| B
    B -->|Read and Write| C
    D <-->|Database Operations| C
    E <-->|REST API| D
    F <-->|Review and Approve| E
```

SpendPilot does not contain an embedded AI model or use an AI inference API.

Claude operates as an external client that communicates with the application through MCP.

## MCP Tools

| Tool | Description |
|---|---|
| `create_expense` | Creates a new business expense with pending approval status |
| `list_expenses` | Retrieves existing expense records |
| `get_expense_summary` | Returns spending totals, remaining demo budget, and pending approvals |

### Example MCP Input

```json
{
  "name": "Client Meeting at Taj Hotel",
  "amount": 4500,
  "category": "Food"
}
```

### Example Workflow

1. A user asks Claude to create a business expense.
2. Claude invokes the `create_expense` MCP tool.
3. The MCP server validates the input.
4. The expense is stored in Supabase.
5. SpendPilot displays the new expense.
6. A human reviewer edits or approves the expense.
7. The updated record is saved permanently.

## Database Schema

The application uses an `expenses` table.

| Column | Data Type | Description |
|---|---|---|
| id | BIGINT | Unique expense identifier |
| name | TEXT | Expense description |
| amount | NUMERIC | Expense amount in INR |
| category | TEXT | Expense category |
| status | TEXT | Pending, Approved, or Rejected |
| source | TEXT | Manual or MCP/Claude creation source |
| created_at | TIMESTAMPTZ | Record creation timestamp |

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses` | Retrieve expenses |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses` | Update expense details or status |
| DELETE | `/api/expenses?id={id}` | Delete an expense |

The expense API is protected using demo authentication.

## Project Structure

```text
spendpilot/
├── app/
│   ├── api/
│   │   ├── expenses/
│   │   │   └── route.ts
│   │   └── [transport]/
│   │       └── route.ts
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
├── lib/
│   └── supabase.ts
├── public/
├── proxy.ts
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

- Node.js
- npm
- Git
- Supabase account

### Clone the Repository

```bash
git clone https://github.com/kashya22/spendpilot.git
cd spendpilot
```

Repository access is required if the repository is private.

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create a `.env.local` file in the project root.

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
DEMO_ACCESS_KEY=your_dashboard_access_key
MCP_ACCESS_KEY=your_mcp_access_key
```

Never commit environment variables or credentials to GitHub.

### Database Setup

Execute the following SQL in the Supabase SQL Editor:

```sql
CREATE TABLE public.expenses (
    id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    category TEXT NOT NULL DEFAULT 'Other',
    status TEXT NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    source TEXT NOT NULL DEFAULT 'Manual',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.expenses TO service_role;

GRANT USAGE, SELECT
ON SEQUENCE public.expenses_id_seq TO service_role;
```

### Start the Development Server

```bash
npm run dev
```

Open:

http://localhost:3000

Use `admin` as the username and your configured demo access key as the password.

## Connecting Claude

1. Open Claude.
2. Navigate to Settings and Connectors.
3. Select Add Custom Connector.
4. Enter SpendPilot as the connector name.
5. Enter the authenticated MCP server URL.
6. Select No sign-in if prompted.
7. Add and enable the connector.

MCP URL format:

```text
https://spendpilot-gules-one.vercel.app/api/mcp?key=YOUR_MCP_ACCESS_KEY
```

The actual access key must be shared privately.

### Example Prompt

> Using the SpendPilot connector, create a business expense for office supplies worth INR 2,500 under the Office category. Confirm the expense ID and approval status.

The new expense should appear in the SpendPilot dashboard, where a human reviewer can modify or approve it.

## Testing

The application has been tested through:

- Manual expense creation
- Expense editing and deletion
- Approval and rejection workflows
- Database persistence
- MCP Inspector
- Remote MCP connection
- Claude-based expense creation
- Vercel deployment

To check TypeScript and the production build:

```bash
npx tsc --noEmit
npm run build
```

## Security

- Supabase credentials remain on the server.
- Environment variables are excluded from Git.
- Row Level Security is enabled in Supabase.
- The dashboard uses HTTP Basic authentication.
- The MCP endpoint requires a separate access key.
- Financial approvals remain under human control.

The current authentication implementation is intended for an MVP demonstration. Production deployment would require stronger authentication, authorization, audit logging, and credential management.

## Business Value

SpendPilot aims to help businesses:

- Reduce repetitive manual data entry
- Improve visibility into business expenses
- Simplify expense approval workflows
- Maintain centralized financial records
- Enable conversational interaction through external MCP clients
- Preserve human oversight of financial decisions

## Current Limitations

- The budget is a fixed demonstration value of INR 75,000.
- The application currently uses a shared demo workspace.
- Authentication is designed for demonstration purposes.
- The spending summary is not yet filtered by accounting period.
- Enterprise-grade audit logs are not implemented.

## Future Enhancements

- Multi-user authentication
- Role-based access control
- Department-wise budgets
- Configurable monthly budgets
- Receipt and invoice uploads
- Multi-level approval workflows
- Financial reports and CSV exports
- Expense audit history
- Multi-tenant business workspaces
- OAuth-based MCP authentication

## Assignment Context

SpendPilot was developed as part of the Volopay Product and Technology Assignment.

The project demonstrates how a conventional business application can integrate with external AI assistants through MCP without embedding AI directly into the product.

The application remains independently functional while enabling external conversational workflows and human-controlled financial decisions.

---

**SpendPilot — Simplifying business spending, one expense at a time.**
