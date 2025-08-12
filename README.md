# Module 4 - Performance Test
**Author:** Menelik Puerta Herrera  
**Clan:** Gosling

## 1. Project Overview
This project implements a complete CRUD system with a functional dashboard, connecting a MySQL database with a Node.js backend and a Tailwind CSS frontend.

The goal is to manage and visualize data efficiently through a RESTful API and a simple but responsive interface.

---

## 2. Normalization & Relational Model
We analyzed the provided Excel file, applied **1NF, 2NF, and 3NF** normalization rules, and designed the **Entity-Relationship Model** in Draw.io.

The database consists of the following main tables:
- **platforms**
- **customers**
- **invoices**
- **transactions**

Each table has well-defined primary and foreign keys to ensure data integrity.

---

## 3. Database Creation (DDL)
We created the database `pd_menelik_puerta_gosling` in MySQL Workbench with all tables and relationships in English.

Example of DDL for `platforms`:

```sql
CREATE TABLE platforms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);
```

The rest of the tables follow the same approach, including constraints like:
- `NOT NULL`
- `UNIQUE`
- `FOREIGN KEY` relationships

---

## 4. Mass Data Loading from CSV
The original Excel file was converted into **4 CSV files** (one per table).  
We implemented an **import script** (`import.js`) to automatically insert these CSV rows into the database.

Command to run the importer:
```bash
npm run import
```
Example console output:
```
Importing into platforms...
✅ Imported 2 rows into platforms
Importing into customers...
✅ Imported 100 rows into customers
...
```

---

## 5. Backend Structure
The backend is built with **Node.js + Express**, with the following structure:

```
backend/
│── server.js
│── routes/
│    ├── customers.js
│    ├── invoices.js
│    ├── platforms.js
│    ├── transactions.js
│── controllers/
│── db/
│    └── connection.js
│── importer/
│    └── import.js
│── package.json
│── .env
```

The `.env` file stores the database credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=pd_menelik_puerta_gosling
```

---

## 6. API Endpoints
The CRUD is fully implemented for all tables.  
Example for `customers`:

- **GET** `/api/customers` → Get all customers
- **POST** `/api/customers` → Create new customer
- **PUT** `/api/customers/:id` → Update customer
- **DELETE** `/api/customers/:id` → Delete customer

---
 
## 7. Frontend Structure
The frontend is built without React, using **HTML + TailwindCSS**.

```
frontend/
│── index.html
│── css/
│    └── styles.css
│── js/
│    └── app.js
│── package.json
│── tailwind.config.js
```

The frontend has:
- A **dashboard** that lists all records from the backend API
- **Forms** for adding and editing records
- **Delete buttons** to remove entries

---

## 8. Running the Project

### Backend
```bash
cd backend
npm install
npm run import   # Optional: load CSV data
npm start
```
The backend will run on:  
[http://localhost:4000](http://localhost:4000)

### Frontend
```bash
cd frontend
npm install
npm start
```
The frontend will run on:  
[http://localhost:3000](http://localhost:3000)

---

## 9. Postman Collection
We tested all endpoints using **Postman**.  
The collection includes:
- GET, POST, PUT, DELETE for all tables
- Example requests with body JSON

---

## 10. Conclusion
This project fulfills all requirements from the Performance Test:
✅ Normalization to 3NF  
✅ ER Model created manually  
✅ Database creation with constraints  
✅ Mass data import from CSV  
✅ Full CRUD with REST API  
✅ Functional frontend dashboard  
✅ Tested with Postman