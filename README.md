# SafeAI Operations Dashboard

A full-stack operations dashboard built as part of the SafeAI Full-Stack Engineer assignment.

The dashboard helps an operations team monitor service usage, request errors, and costs across different services.

## Features

- **Usage API:** Serves service usage data through a Next.js API route.
- **Operations Dashboard:** Displays service usage records in a structured table.
- **Key Metrics:**
  - Total Requests
  - Error Rate
  - Total Cost
- **Service Filter:** Filter records and metrics by selecting a specific service.
- **Data Quality Handling:**
  - Validates incoming records.
  - Normalizes service names.
  - Removes exact duplicate records.
  - Handles missing latency values.
  - Identifies negative cost records.

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Node.js

## Project Structure

```text
project/
├── data/
│   └── service-usage.json
├── src/
│   └── app/
│       ├── api/
│       │   └── usage/
│       │       └── route.ts
│       └── dashboard/
│           └── page.tsx
├── package.json
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

### 2. Navigate to the project directory

```bash
cd safeai-operations-dashboard
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Open the dashboard

Visit:

```text
http://localhost:3000/dashboard
```

## API Endpoint

The project provides the following API endpoint:

```text
GET /api/usage
```

It returns the processed service usage records along with a data quality summary.

## Data Handling

The dashboard processes the provided JSON dataset while preserving important data-quality information.

- Exact duplicate records are removed.
- Service names are normalized to lowercase.
- Records with missing latency values are retained and displayed as `N/A`.
- Negative cost records are retained in the table and excluded from the total cost calculation.

## Future Improvements

Potential improvements include:

- Date range filtering
- Search functionality
- Service performance anomaly insights
- Automated tests for data processing

## Author

Adarsh

