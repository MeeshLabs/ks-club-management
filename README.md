# 🏸 KS Club Management

**A centralized club management platform for Kirisappayo Badminton Club.**

KS Club Management is a web-based application designed to simplify and streamline the day-to-day operations of Kirisappayo Badminton Club, including membership management, monthly fee collection, court expenses, shuttle purchases and financial tracking.

The goal is to maintain transparent financial records, simplify administrative tasks and provide better visibility into the club's overall financial activities.

## 🎯 Project Objectives

- Simplify monthly membership fee collection.
- Maintain accurate income and expense records.
- Track court rental payments and other club expenses.
- Manage shuttle purchases and related expenses.
- Monitor outstanding member payments.
- Provide a centralized financial dashboard and reports.
- Improve transparency and accountability in club management.

## ✨ Planned Features

### 👥 Member Management

- Member registration and profiles.
- Membership fee configuration.
- Member payment history.
- Active and inactive member tracking.

### 💰 Financial Management

- Monthly membership fee collection.
- Paid and pending payment tracking.
- Income and expense management.
- Transaction history.
- Monthly financial summaries.

### 🏸 Court Management

- Weekly court schedule management.
- Court rental fee tracking.
- Monthly court expense calculations.
- Court payment history.

### 🎾 Shuttle Management

- Shuttle barrel purchase tracking.
- Purchase history and expenses.
- Shuttle inventory tracking.

### 📊 Dashboard & Reports

- Current club balance.
- Monthly income and expenses.
- Outstanding membership fees.
- Financial reports.
- Transaction summaries.

## 🛠️ Technology Stack

| Layer            | Technology     |
| ---------------- | -------------- |
| Frontend         | Next.js        |
| Backend          | NestJS         |
| Language         | TypeScript     |
| Database         | PostgreSQL     |
| ORM              | Prisma         |
| Styling          | Tailwind CSS   |
| Version Control  | Git & GitHub   |
| CI/CD            | GitHub Actions |
| Containerization | Docker         |

_Technology selections are planned and may evolve during development._

## 📁 Project Structure

```text
ks-club-management/
│
├── apps/
│   ├── web/                 # Next.js frontend
│   └── api/                 # NestJS backend
│
├── packages/
│   ├── shared/              # Shared types and utilities
│   └── config/              # Shared configurations
│
├── infrastructure/
│   ├── docker/
│   └── deployment/
│
├── docs/                    # Project documentation
│
├── .github/
│   └── workflows/           # GitHub Actions
│
├── docker-compose.yml
├── package.json
├── README.md
└── .gitignore
```

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS)
- npm
- PostgreSQL
- Git
- Docker (optional)

### Clone the Repository

```bash
git clone https://github.com/MeeshLabs/ks-club-management.git

cd ks-club-management
```

### Install Dependencies

```bash
npm install
```

### Environment Configuration

Create the required environment files for the frontend and backend.

Configure database credentials and application environment variables before running the applications.

### Run the Application

Refer to the individual application README files for frontend and backend development commands.

## 🔄 Development Workflow

This project follows Conventional Commits for consistent commit messages.

Examples:

```bash
chore: initialize project structure
feat: add member management module
feat: implement monthly fee tracking
fix: correct financial balance calculation
docs: update project documentation
```

## 🔐 Security

- Protect sensitive member and financial information.
- Use environment variables for application secrets.
- Never commit credentials or database passwords.
- Implement role-based
