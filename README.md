# Logitech Inventory System

Inventory management and BI dashboard application built with Node.js, Express, MySQL, MongoDB, and a vanilla JS frontend.

## Features

- CRUD for customers, suppliers, inventory, and sales (MySQL)
- BI analytics views (MongoDB)
  - Supplier analysis
  - Customer behavior
  - Star products
  - Dashboard summary
- Bulk import for BI transactions from XLSX/CSV

## Tech Stack

- Backend: Node.js + Express
- Operational DB: MySQL
- BI DB: MongoDB
- Frontend: HTML/CSS/JavaScript

## Project Structure

- `src/` backend application code
- `public/` frontend assets
- `uploads/` uploaded files
- `migrate-db.js` MySQL schema migration script
- `init-bi.js` sample BI data seeding script

## Setup

1. Install dependencies:
   - `npm install`
2. Configure environment variables (optional if defaults are valid):
   - `PORT`
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
   - `MONGO_URI`, `MONGO_DB`

## Run

- Development mode:
  - `npm run dev`
- Production mode:
  - `npm start`

Server default URL: `http://localhost:3000`

## BI Data Import

Use the **Business Intelligence → Import Data** view in the UI to upload transaction files into MongoDB.

Supported files:

- `.xlsx`
- `.xls`
- `.csv`

## Notes

- Supplier analysis in BI is sourced from MongoDB transactions.
- Ensure BI imports include supplier-related columns for purchase analytics.


## AUTHOR
 Andres hurtado grupo thompson


