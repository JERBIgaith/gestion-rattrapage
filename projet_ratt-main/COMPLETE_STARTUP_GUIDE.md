# Complete Startup Guide

## Your Project Paths

**Backend:** `C:\Users\GAYTH\Desktop\mdm hana\projet_ratt-main`
**Frontend:** `C:\Users\GAYTH\Desktop\mdm hana\projet_ratt_front_admin-main`

---

## 🚀 Option 1: Start Everything at Once (EASIEST)

### Step 1: Edit the API Key
1. Open `start-fullstack.ps1` in a text editor
2. Replace `your_gemini_api_key_here` with your actual Gemini API key
3. Save the file

### Step 2: Run the Script
```powershell
./start-fullstack.ps1
```

This will:
- ✅ Check MySQL is running
- ✅ Start backend in a new window
- ✅ Start frontend in another new window
- ✅ Keep both running

**Done!** Two terminal windows will open automatically.

---

## 🔧 Option 2: Start Manually (Step by Step)

### Terminal 1 - Start Backend

```powershell
# You're already here
cd "C:\Users\GAYTH\Desktop\mdm hana\projet_ratt-main"

# Set environment variables
$env:GEMINI_API_KEY = "your_api_key_here"
$env:DB_PASSWORD = ""

# Start backend
./mvnw spring-boot:run
```

Wait for: `Started RattrapageApplication in X.XXX seconds`

### Terminal 2 - Start Frontend

Open a **NEW** PowerShell window:

```powershell
# Navigate to frontend (use quotes because of space in path)
cd "C:\Users\GAYTH\Desktop\mdm hana\projet_ratt_front_admin-main"

# Install dependencies (first time only)
npm install

# Start frontend
npm run dev
```

---

## 🎯 Option 3: Use Individual Scripts

### Start Backend Only:
```powershell
./run.ps1
```

### Start Frontend Only:
```powershell
./start-frontend-only.ps1
```

---

## 📝 Important Notes

### About the Space in Path
Your folder name has a space: `mdm hana`

When using `cd` command, you MUST use quotes:
```powershell
# ✅ CORRECT
cd "C:\Users\GAYTH\Desktop\mdm hana\projet_ratt_front_admin-main"

# ❌ WRONG (will fail)
cd C:\Users\GAYTH\Desktop\mdm hana\projet_ratt_front_admin-main
```

### Startup Order
1. **Always start BACKEND first**
2. Wait for backend to fully start
3. Then start FRONTEND

### Ports
- Backend: `http://localhost:8084`
- Frontend: `http://localhost:3000` or `http://localhost:5173` (check frontend terminal)

### Stopping
- Press `Ctrl+C` in each terminal window
- Or close the terminal windows

---

## 🔍 Troubleshooting

### Problem: "cd" command fails with space in path
**Solution:** Use quotes around the path
```powershell
cd "C:\Users\GAYTH\Desktop\mdm hana\projet_ratt_front_admin-main"
```

### Problem: "npm: command not found"
**Solution:** Install Node.js from https://nodejs.org/

### Problem: "MySQL not running"
**Solution:** 
```powershell
# Check MySQL status
Get-Service MySQL*

# Start MySQL if stopped
Start-Service MySQL80  # or your MySQL service name
```

### Problem: Frontend can't connect to backend
**Solution:**
1. Make sure backend is running (check Terminal 1)
2. Backend should show: `Started RattrapageApplication`
3. Check backend URL: http://localhost:8084
4. Check browser console (F12) for errors

### Problem: Port already in use
**Solution:**
- Backend: Change `server.port` in `application.properties`
- Frontend: It will usually suggest another port automatically

---

## 📋 Quick Commands Reference

### Navigate to Backend:
```powershell
cd "C:\Users\GAYTH\Desktop\mdm hana\projet_ratt-main"
```

### Navigate to Frontend:
```powershell
cd "C:\Users\GAYTH\Desktop\mdm hana\projet_ratt_front_admin-main"
```

### Check if MySQL is Running:
```powershell
Get-Service MySQL*
```

### Start MySQL:
```powershell
Start-Service MySQL80
```

### Check Node.js Version:
```powershell
node -v
npm -v
```

---

## 🎬 Recommended Workflow

### First Time Setup:
1. Edit `start-fullstack.ps1` and add your API key
2. Run `./start-fullstack.ps1`
3. Wait for both applications to start
4. Open browser to frontend URL

### Daily Development:
1. Run `./start-fullstack.ps1`
2. Start coding!
3. Press Ctrl+C in both terminals when done

---

## 📚 Additional Resources

- **QUICK_START.txt** - Simple instructions
- **FRONTEND_INTEGRATION.md** - API integration guide
- **SECURITY_SETUP.md** - API key security
- **HOW_TO_RUN.md** - Detailed backend guide

---

## ✅ Checklist Before Starting

- [ ] MySQL is running
- [ ] Node.js is installed
- [ ] Gemini API key is set in script
- [ ] Both project folders exist
- [ ] You're in the backend folder

Ready? Run: `./start-fullstack.ps1`
