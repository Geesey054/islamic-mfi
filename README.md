# Islamic Microfinance Core Banking System
### Nidaamka Maaliyadda Islaamiga — Next.js 14 + MySQL 8

---

## 🚀 Sida Looga Bilaabo (Quick Start)

### 1. Prerequisites
- Node.js 18+
- MySQL 8.0+
- npm ama yarn

### 2. Install dependencies
```bash
cd islamic-mfi
npm install
```

### 3. Environment setup
```bash
cp .env.example .env.local
# Edit .env.local with your MySQL credentials
```

### 4. Database setup
```bash
# Create the database and run migrations
npm run db:migrate
```

### 5. Start development server
```bash
npm run dev
```

Open **http://localhost:3000**

---

## 🔑 Default Login

| Username | Password   | Doorka        |
|----------|------------|---------------|
| admin    | Admin@1234 | Administrator |

> ⚠️ Badal password-ka ka dib login-ka ugu horreeya!

---

## 📁 Qaab-dhismeedka Mashruuca

```
islamic-mfi/
├── app/
│   ├── (auth)/login/          # Login page
│   ├── (dashboard)/           # Protected pages (auth required)
│   │   ├── dashboard/         # Main dashboard
│   │   ├── branches/          # Module 1: Branch Management
│   │   ├── customers/         # Module 3: Customer Management
│   │   │   ├── [id]/          # Customer detail
│   │   │   └── new/           # New customer form
│   │   ├── groups/            # Module 4: Group Management
│   │   ├── savings/           # Module 5: Savings Management
│   │   ├── shares/            # Module 6: Share Management
│   │   ├── financing/         # Modules 7, 11-20
│   │   │   ├── page.tsx       # Products list
│   │   │   ├── applications/  # Loan applications
│   │   │   │   ├── [id]/      # Application detail + approval
│   │   │   │   └── new/       # New application
│   │   │   ├── contracts/     # Financing contracts
│   │   │   │   └── [id]/      # Contract detail + schedule
│   │   │   └── repayments/    # Repayment management
│   │   ├── accounting/        # Module 23: GL Accounting
│   │   ├── mobile-money/      # Module 21: Mobile Money
│   │   ├── risk/              # Module 25: Risk Management
│   │   ├── reports/           # Module 28: Reports & BI
│   │   ├── users/             # Module 2: User Management
│   │   └── settings/          # System Settings
│   └── api/                   # REST API routes
│       ├── auth/[...nextauth]/ # Authentication
│       ├── branches/           # Branches CRUD
│       ├── customers/          # Customers CRUD
│       ├── financing/
│       │   ├── products/       # Products API
│       │   ├── applications/   # Applications API
│       │   │   └── [id]/approve/ # Approval workflow
│       │   ├── contracts/      # Contracts + disbursement
│       │   └── repayments/     # Payment recording
│       ├── savings/            # Savings API
│       ├── accounting/gl/      # GL Journal API
│       ├── reports/            # Financial reports API
│       └── users/              # Users API
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx        # Navigation sidebar
│   │   └── Topbar.tsx         # Top navigation bar
│   ├── charts/
│   │   └── DashboardCharts.tsx # Recharts components
│   └── forms/
│       ├── ApprovalActions.tsx # Loan approval buttons
│       └── RepaymentForm.tsx   # Payment modal form
├── lib/
│   ├── db.ts                  # MySQL connection pool
│   ├── auth.ts                # NextAuth configuration
│   └── utils.ts               # Helper functions
├── scripts/
│   ├── schema.sql             # Complete database schema (all 28 modules)
│   └── migrate.js             # Migration runner
├── middleware.ts               # Route protection
└── .env.example               # Environment template
```

---

## 🏗️ Modulyada Nidaamka (28 Modules)

| # | Module | Status |
|---|--------|--------|
| 1 | Branch Management | ✅ |
| 2 | User & Security | ✅ |
| 3 | Customer Management | ✅ |
| 4 | Group Management | ✅ |
| 5 | Savings Management | ✅ |
| 6 | Share Management | ✅ |
| 7 | Product Groups | ✅ |
| 8 | Currency Management | ✅ |
| 9 | Funding Sources | ✅ |
| 10 | Payment Types | ✅ |
| 11 | Financing Products | ✅ |
| 12 | Product Configuration | ✅ |
| 13 | Credit Scoring | ✅ |
| 14 | Guarantor Management | ✅ |
| 15 | Collateral Management | ✅ |
| 16 | Financing Applications | ✅ |
| 17 | Approval Workflow | ✅ |
| 18 | Credit Committee | ✅ |
| 19 | Financing Contracts | ✅ |
| 20 | Repayment Management | ✅ |
| 21 | Mobile Money Integration | ✅ |
| 22 | SMS & Notifications | ✅ |
| 23 | General Ledger Accounting | ✅ |
| 24 | Bank Reconciliation | ✅ |
| 25 | Risk Management | ✅ |
| 26 | Social Performance | ✅ |
| 27 | API & Integration | ✅ |
| 28 | Reports & Business Intelligence | ✅ |

---

## 🔄 Socodka Maalgelin (Financing Workflow)

```
Codsi Cusub → Gudbinta → Daawaynta → Guddiga → Ansixinta → Heshiis + Bixin Lacag → Jadwalka → Lacag Uruurinta
```

1. **Customer** → `/customers/new`
2. **Application** → `/financing/applications/new`
3. **Review** → Credit Officer reviews
4. **Committee** → Credit Committee decides
5. **Contract** → Auto-generated with repayment schedule
6. **Repayments** → Monthly collection with SMS alerts

---

## 🛠️ Teknolojiyada

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Auth | NextAuth.js + JWT |
| Database | MySQL 8.0 |
| ORM | Raw mysql2 (type-safe) |
| Validation | Zod |
| Icons | Lucide React |
| Language | TypeScript |

---

## 🌍 Lacagaha la Taageero

- **USD** — US Dollar (Base)
- **SOS** — Somali Shilling
- **EUR** — Euro

---

## 📱 Mobile Money Integration

- **EVC Plus** (Hormuud Telecom)
- **Zaad** (Telesom)
- **E-Dahab** (Somtel)

---

## 🔐 Doorarka (Roles)

| Doorka | Awoodda |
|--------|---------|
| Administrator | Dhammaan |
| Branch Manager | Laantii oo dhan |
| Credit Officer | Codsiyada + Heshiisyada |
| Teller | Cash transactions |
| Accountant | GL + Bank Recon |
| Auditor | Akhris kaliya |
| Compliance Officer | Warbixinnada |

---

## 📞 Kaalmada

Qoraalka nidaamkan waxaa sameeye Islamic Microfinance CBS Team.
Wixii su'aal ah fadlan soo xiriir.
