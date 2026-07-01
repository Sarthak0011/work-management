# JSC - CA Office Workflow Manager

A beautiful, light-speed workflow manager application designed for CA offices. Built as a full-stack React and Node.js application, persisting data in PostgreSQL.

Designed for easy local setup and usage on local network devices.

---

## 🚀 Features

- 🔌 **Dynamic Database Connection** — Log in using your local PostgreSQL username and password directly from the browser login screen.
- 👥 **Role-based Authentication** — Log in as Admin/Owner or Staff using plain-text passwords stored directly in the database.
- 🏠 **Dashboard** — Visual representation of team workload, task progress, and quick statistics.
- 📋 **Work Register** — Complete status tracking for all deliverables with filter options by status, staff, and urgency.
- 🗂 **Client-wise View** — Group all active tasks under their respective client name in a single continuous layout.
- ✅ **Completed Work** — Auto-archives completed tasks from active registers.
- 📊 **Monthly Report** — Staff-wise performance breakdown and category summaries. Support for saving to PDF / Direct Print.
- 👥 **Clients & Contacts** — Manage clients, tax IDs (PAN/GSTIN), and contact details with built-in WhatsApp & Email launchers.
- 📥 **CSV Bulk Import** — Import clients instantly from a CSV list.
- 📝 **Inquiries** — Lead tracking with quote management and auto-conversion into the client database.
- 💬 **Discussion Notes** — Collaborative chat for tasks between Admin and assigned Staff with instant unread badge alerts.
- 📱 **Mobile & Local Network Ready** — Access the application on other devices connected to the same Wi-Fi network.

---

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Axios, HSL CSS variables, Flexbox/Grid
- **Backend**: Node.js, Express, `pg` (PostgreSQL Client with Connection Pool Cache)
- **Database**: PostgreSQL

---

## 💻 Local Setup Guide

Follow these steps to get the project running on your local machine:

### 1. Database Creation
Make sure PostgreSQL is running on your machine, then create a new database.
You can run this in your terminal:
```bash
createdb jsc_ca_workflow
```
*(Or use PgAdmin, DBeaver, or psql command: `CREATE DATABASE jsc_ca_workflow;`)*

### 2. Configure environment variables
Create a `.env` file in the `backend` folder:
```bash
cp backend/.env.example backend/.env
```
Open `backend/.env` and update the database name, host, and port if needed:
```env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jsc_ca_workflow
```

> [!NOTE]
> You do **not** need to put database username or password in this `.env` file. You will be prompted to enter them securely on the frontend login page when you launch the app.

### 3. Run the Application
From the **root folder** of the project, run:

```bash
# Install dependencies for both frontend and backend automatically
npm install

# Start both servers (Backend on :3001, Frontend on :5173) in concurrently mode
npm run dev
```

The server automatically detects your database credentials upon your first login attempt and initializes all required tables and relationships.

---

## 📱 Accessing on Local Network / Other Devices

You can access this application on your mobile phone, tablet, or another computer on the same Wi-Fi network:

1. Look at the terminal output when running `npm run dev`. Vite will display your local network IP (e.g. `http://192.168.1.2:5173/`).
2. Open that URL in the web browser of your phone or other device.
3. Login using your Mac/PC's PostgreSQL database username and password.

---

## 🔑 Default App Credentials
Once database connection is verified, use these default credentials to log in as Admin:
- **User Role**: Admin (Workspace Owner)
- **Password**: `admin123`

You can change this password at any time in **Admin Settings** (located at the bottom of the sidebar) after logging in.

---

## 🛠️ Troubleshooting

If you run into issues restarting the server because ports `3001` or `5173` are locked/in-use, refer to our [Troubleshooting Guide](file:///Users/sarthaksolanki/Developer/projects/work-management/PORT_TROUBLESHOOTING.md) to close background processes on Windows, macOS, and Linux.

