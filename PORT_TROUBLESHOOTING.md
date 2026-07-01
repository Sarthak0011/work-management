# 🛑 Troubleshooting: Stopping Background Processes

Sometimes when you stop `npm run dev` (using Ctrl+C), the child processes running Vite (Frontend, port `5173`) and Node/Nodemon (Backend, port `3001`) might keep running in the background.

This will cause an **`EADDRINUSE: address already in use :::3001`** or `:::5173` error the next time you try to start the app.

Here is how to find and stop (kill) these background processes on Windows, macOS, and Linux.

---

## 🍎 macOS & 🐧 Linux

### Step 1: Find the process using the port
Run the following commands to find the Process ID (PID):

```bash
# For backend (Port 3001)
lsof -i :3001

# For frontend (Port 5173)
lsof -i :5173
```

You will see output similar to this:
```text
COMMAND  PID  USER             FD   TYPE DEVICE SIZE/OFF NODE NAME
node     5640 sarthaksolanki   13u  IPv6 0x...       0t0  TCP *:3001 (LISTEN)
```
Take note of the number under the **PID** column (in this case, `5640`).

### Step 2: Kill the process
Use the `kill` command with the PID you found:

```bash
kill -9 <PID>

# Example:
kill -9 5640
```

### Quick One-Liner (macOS & Linux)
To find and kill whatever is on those ports in a single command:
```bash
kill -9 $(lsof -t -i:3001) 2>/dev/null
kill -9 $(lsof -t -i:5173) 2>/dev/null
```

---

## 🪟 Windows (Command Prompt or PowerShell)

### Step 1: Find the process using the port
Open your Command Prompt (`cmd`) or PowerShell, and search for the active port:

```cmd
# For backend (Port 3001)
netstat -ano | findstr :3001

# For frontend (Port 5173)
netstat -ano | findstr :5173
```

You will see output similar to this:
```text
  TCP    0.0.0.0:3001           0.0.0.0:0              LISTENING       12344
```
The number at the very end of the line is the Process ID (PID) (in this case, `12344`).

### Step 2: Kill the process
Run the following command using the PID:

```cmd
taskkill /PID <PID> /F

# Example:
taskkill /PID 12344 /F
```
*(The `/F` flag forces the process to close).*
