# How to Run the Application

## Prerequisites

✅ **Already Installed:**
- Java 17 (OpenJDK 17.0.16)
- MySQL (Running)
- Maven (included via Maven Wrapper)

## Quick Start

### Option 1: Using Startup Scripts (Recommended)

#### For PowerShell:
```powershell
# 1. Edit run.ps1 and add your Gemini API key
# 2. Run the script
./run.ps1
```

#### For Command Prompt:
```cmd
# 1. Edit run.bat and add your Gemini API key
# 2. Run the script
run.bat
```

### Option 2: Manual Setup

#### Step 1: Set Environment Variables

**PowerShell:**
```powershell
$env:GEMINI_API_KEY = "your_new_gemini_api_key"
$env:DB_PASSWORD = ""
```

**Command Prompt:**
```cmd
set GEMINI_API_KEY=your_new_gemini_api_key
set DB_PASSWORD=
```

#### Step 2: Run the Application
```bash
./mvnw spring-boot:run
```

### Option 3: Using Eclipse

1. Right-click on the project → **Run As** → **Run Configurations**
2. Select **Spring Boot App** → **New Configuration**
3. Go to **Environment** tab
4. Add variables:
   - Name: `GEMINI_API_KEY`, Value: `your_api_key`
   - Name: `DB_PASSWORD`, Value: (leave empty or your password)
5. Click **Run**

### Option 4: Build and Run JAR

```bash
# Build the JAR file
./mvnw clean package

# Run the JAR
java -jar target/rattrapage-0.0.1-SNAPSHOT.jar
```

## Verify Application is Running

Once started, you should see:
```
Started RattrapageApplication in X.XXX seconds
```

### Access the Application:
- **Base URL:** http://localhost:8084
- **API Endpoints:** http://localhost:8084/api/...

### Test Endpoints:
```bash
# Example: Get all users (adjust based on your actual endpoints)
curl http://localhost:8084/api/users

# Example: Health check (if actuator is enabled)
curl http://localhost:8084/actuator/health
```

## Database Setup

The application will automatically create tables in MySQL on first run (thanks to `spring.jpa.hibernate.ddl-auto=update`).

**Database Details:**
- Host: localhost:3306
- Database: rattrapage_db
- Username: root
- Password: (empty or set via DB_PASSWORD)

### Create Database (if not exists):
```sql
CREATE DATABASE IF NOT EXISTS rattrapage_db;
```

## Troubleshooting

### Issue: "Cannot connect to database"
**Solution:**
1. Check MySQL is running: `Get-Service MySQL*`
2. Verify database exists: `mysql -u root -e "SHOW DATABASES;"`
3. Create database: `mysql -u root -e "CREATE DATABASE rattrapage_db;"`

### Issue: "Port 8084 already in use"
**Solution:**
1. Change port in `application.properties`: `server.port=8085`
2. Or kill the process using port 8084

### Issue: "GEMINI_API_KEY not found"
**Solution:**
1. Make sure you set the environment variable before running
2. Or temporarily add it to `application.properties` (NOT recommended for production)

### Issue: Build fails
**Solution:**
```bash
# Clean and rebuild
./mvnw clean install -U
```

## Stopping the Application

- Press **Ctrl + C** in the terminal
- Or close the terminal window

## Development Mode

For auto-reload during development:
```bash
./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-Dspring.devtools.restart.enabled=true"
```

## Available Endpoints (Examples)

Based on your controllers, you should have endpoints like:
- `/api/auth/**` - Authentication
- `/api/users/**` - User management
- `/api/absences/**` - Absence management
- `/api/rattrapages/**` - Rattrapage sessions
- `/api/classes/**` - Class management
- `/api/matieres/**` - Subject management
- `/api/departements/**` - Department management
- `/api/messages/**` - Messaging
- `/api/chat/**` - Chat with Gemini AI

Check your controllers for exact endpoint paths!

## Next Steps

1. ✅ Set up your Gemini API key
2. ✅ Run the application
3. ✅ Test the endpoints with Postman or curl
4. ✅ Check the logs for any errors
5. ✅ Start developing!

---

**Need Help?** Check the application logs in the console for detailed error messages.
