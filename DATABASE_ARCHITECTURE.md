# Database Architecture Documentation

## Overview

This project uses **two complementary databases**:
- **MySQL**: Operational data (normalized relational)
- **MongoDB**: Analytics data (denormalized document-based)

---

## 1. MySQL Database Design (Relational / SQL)

### Structure
```
customers → sales ← inventory
suppliers → purchases ← inventory
```

### Why Normalized?

**Normalization** is organizing data to eliminate redundancy and improve consistency.

#### Benefits:
- **No duplicate data**: Customer name stored once; referenced by ID in 100 sales
- **Easy updates**: Change customer email → updates everywhere automatically
- **Data integrity**: Foreign keys prevent orphaned records
- **Efficient storage**: One `customers` table with 50 records vs repeating data in 1000 sales rows

#### Example:
 **Denormalized (Bad)**:
```
Sales Table:
customer_id | customer_name | customer_email | product | quantity
1           | John Smith    | john@mail.com  | Laptop  | 5
2           | John Smith    | john@mail.com  | Monitor | 3
```
Problem: "John Smith" and "john@mail.com" repeated. If email changes, must update 2 rows.

**Normalized (Good)**:
```
Customers Table:
id | name       | email
1  | John Smith | john@mail.com

Sales Table:
id | customer_id | product | quantity
1  | 1           | Laptop  | 5
2  | 1           | Monitor | 3
```
Benefit: Update email once in `customers` table. All sales automatically reflect change.

### SQL Tables in This Project

```sql
customers (id, name, email, phone, address)
suppliers (id, name, email, address)
inventory (id, category, product_name, unit_price, quantity)
sales (id, transaction_id, customer_id, supplier_id, inventory_id, date)
```

**Relationships**: `sales` table uses `customer_id`, `supplier_id`, `inventory_id` as **foreign keys** (references, not embedded copies).

---

## 2. MongoDB Database Design (Document-Based / NoSQL)

### Structure
```
transactions collection
  ├── type: "purchase" | "sale"
  ├── supplierId, supplierName
  ├── customerId, customerName
  └── items[]  ← EMBEDDED (not referenced)
      ├── productId, productName, category
      ├── quantity, unitPrice, totalPrice
      └── ...
```

### Why Denormalized (Embedded)?

**Denormalization** in MongoDB means storing related data together in the same document.

#### Benefits:
- **Single query**: Get entire transaction (customer, products, prices) in one fetch
- **No joins needed**: MongoDB reads documents as-is; relational DBs must combine multiple tables
- **Flexible schema**: Add fields without schema migrations
- **Analytics-optimized**: BI queries aggregate entire documents without JOIN operations

#### Example:
 **Referenced (MongoDB anti-pattern)**:
```javascript
// Purchase document
{
  _id: ObjectId,
  supplierId: "SUP001",  // ← Just a reference
}

// Would need separate queries:
db.suppliers.findOne({ _id: "SUP001" })  // Get supplier name
db.items.find({ purchaseId: _id })       // Get items
// ↑ Two queries + application logic = slower
```

**Embedded (MongoDB best-practice for analytics)**:
```javascript
{
  _id: ObjectId,
  type: "purchase",
  supplierId: "SUP001",
  supplierName: "Acme Electronics",    // ← Embedded (denormalized)
  items: [
    {
      productId: "P1",
      productName: "Laptop",
      category: "Computers",
      quantity: 10,
      unitPrice: 500,
      totalPrice: 5000
    }
  ]
}
// One query gets everything needed
```

#### Why Embed for BI?
- **Aggregation pipelines** (MongoDB's query language for analytics) operate on documents
- Example: `db.transactions.aggregate([{ $unwind: "$items" }, { $group: ... }])`
- No supplier name? Aggregation fails. Embedded data = reliable analytics.
- **Immutable snapshots**: Historical data (what supplier name WAS at purchase time) preserved

---

## 3. Two-Database Strategy

### When to Use MySQL (Normalized)
```
CRUD Operations (Create, Read, Update, Delete)
├─ Add new customer ✓
├─ Update supplier email ✓
├─ Delete sale record ✓
└─ Complex relational queries ✓
```

### When to Use MongoDB (Denormalized)
```
Analytics & BI
├─ "Which suppliers sent most items?" ✓
├─ "What's total inventory value per supplier?" ✓
├─ "Category breakdown" ✓
└─ Historical snapshots (supplier name at transaction time) ✓
```

### Data Flow
```
User imports Excel
    ↓
→ Process & validate
    ↓
→ MySQL: Store operational references (customer_id, supplier_id)
→ MongoDB: Store complete transaction snapshot (embedded data)
    ↓
BI Dashboard queries MongoDB (faster for aggregations)
UI updates reference MySQL (operational needs)
```

---

## 4. Quick Reference

| Aspect | MySQL | MongoDB |
|--------|-------|---------|
| Data Organization | Normalized (split across tables) | Denormalized (data together) |
| Relationships | Foreign keys (references) | Embedded documents |
| Query Style | SQL with JOINs | Aggregation pipelines |
| Use Case | Operational (add/update/delete) | Analytics (aggregate/summarize) |
| Performance | Best for relational queries | Best for document-wide operations |
| Schema | Fixed structure | Flexible/dynamic |
| Redundancy | Eliminated (efficient) | Accepted (for speed) |

---

## 5. Why This Design Works

 **Best of both worlds**:
- MySQL keeps operational data clean and updatable
- MongoDB keeps analytics data complete and queryable
- No conflicts: they serve different purposes
- Scalable: Analytics won't slow down operational queries

**Matches business needs**:
- Transactions are immutable (when was supplier name X for this purchase?)
- Items are embedded (inseparable from transaction)
- Historical accuracy (no "update everywhere" problems)

---

## Summary for Interviewers

*"We use MySQL for OLTP (operational) with normalized schema to eliminate redundancy and ensure data consistency. We use MongoDB for OLAP (analytics) with denormalized schema to optimize aggregation queries and preserve historical snapshots. This separation ensures each database excels at its purpose."*

