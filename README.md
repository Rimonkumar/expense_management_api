# Expense Management API

Advanced Expense Management System built with NestJS, MongoDB (Mongoose), and JWT.

## Features
- JWT Authentication (Login/Register)
- Category Management (Slug, Color, Icon)
- Expense Tracking (Multi-filter, Sorting, Receipt Upload)
- Monthly Budgets with Overrun Alerts
- Recurring Expenses (Daily, Weekly, Monthly) with Cron Catch-up
- Advanced Reports (Monthly Summary, Spending Trends)
- Secure File Storage (User-isolated receipts)

## Setup
1. `npm install`
2. Create `.env` file with:
   ```
   MONGO_URI=your_mongodb_uri
   JWT_SECRET=your_secret_key
   ```
3. `npm run start:dev`

## API Documentation
Once running, visit: `http://localhost:3000/api/docs` (Swagger UI)

## Scripts
- **Seed Data**: `npx ts-node scripts/seed.ts` (Creates dummy user, cats, and expenses)
- **Check Indexes**: Use MongoDB shell: `db.expenses.getIndexes()`

## Examples
- **Summary**: `GET /api/reports/summary?month=2024-04`
- **Trend**: `GET /api/reports/trend?from=2024-01&to=2024-04`
