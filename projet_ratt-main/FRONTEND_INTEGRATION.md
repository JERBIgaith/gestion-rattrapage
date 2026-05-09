# Frontend Integration Guide

## Backend Configuration

✅ **CORS is now configured** to allow requests from common frontend development ports:
- http://localhost:3000 (React)
- http://localhost:5173 (Vite)
- http://localhost:4200 (Angular)
- http://localhost:8080 (Vue)

## Frontend Setup

### 1. Configure API Base URL

In your frontend project, set the backend API URL:

#### React (.env file):
```env
REACT_APP_API_URL=http://localhost:8084/api
```

#### React with Vite (.env file):
```env
VITE_API_URL=http://localhost:8084/api
```

#### Angular (environment.ts):
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8084/api'
};
```

#### Vue (.env file):
```env
VUE_APP_API_URL=http://localhost:8084/api
```

### 2. Example API Calls

#### Using Fetch (JavaScript):
```javascript
// Login example
const login = async (username, password) => {
  const response = await fetch('http://localhost:8084/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Important for cookies/sessions
    body: JSON.stringify({ username, password })
  });
  return await response.json();
};

// Get users example
const getUsers = async () => {
  const response = await fetch('http://localhost:8084/api/users', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include'
  });
  return await response.json();
};
```

#### Using Axios (JavaScript):
```javascript
import axios from 'axios';

// Configure axios instance
const api = axios.create({
  baseURL: 'http://localhost:8084/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Login example
const login = async (username, password) => {
  const response = await api.post('/auth/login', { username, password });
  return response.data;
};

// Get users example
const getUsers = async () => {
  const response = await api.get('/users');
  return response.data;
};
```

### 3. Available Endpoints

All endpoints are prefixed with `/api`:

#### Authentication
```
POST   /api/auth/login
POST   /api/auth/register
POST   /api/auth/logout
```

#### Users
```
GET    /api/users
GET    /api/users/{id}
POST   /api/users
PUT    /api/users/{id}
DELETE /api/users/{id}
```

#### Absences
```
GET    /api/absences
POST   /api/absences
GET    /api/absences/enseignant/{id}
GET    /api/absences/etudiant?departementId={id}&classeId={id}&date={date}
```

#### Rattrapages
```
GET    /api/rattrapages
POST   /api/rattrapages
PUT    /api/rattrapages/{id}
DELETE /api/rattrapages/{id}
```

#### Classes
```
GET    /api/classes
GET    /api/classes/{id}
POST   /api/classes
PUT    /api/classes/{id}
DELETE /api/classes/{id}
```

#### Matières
```
GET    /api/matieres
GET    /api/matieres/{id}
POST   /api/matieres
PUT    /api/matieres/{id}
DELETE /api/matieres/{id}
```

#### Départements
```
GET    /api/departements
GET    /api/departements/{id}
POST   /api/departements
PUT    /api/departements/{id}
DELETE /api/departements/{id}
```

#### Chapitres
```
GET    /api/chapitres
GET    /api/chapitres/matiere/{matiereId}
POST   /api/chapitres
PUT    /api/chapitres/{id}
DELETE /api/chapitres/{id}
```

#### Messages
```
GET    /api/messages
GET    /api/messages/conversation/{userId1}/{userId2}
POST   /api/messages
```

#### Chat (Gemini AI)
```
POST   /api/chat/ask
Body: { "message": "your question here" }
```

#### Notifications
```
GET    /api/notifications/user/{userId}
POST   /api/notifications
PUT    /api/notifications/{id}/read
```

#### Presence
```
GET    /api/presences
POST   /api/presences
GET    /api/presences/rattrapage/{rattrapageId}
```

### 4. Running Both Applications

#### Terminal 1 - Backend:
```bash
cd path/to/backend
./run.ps1
```
Wait for: "Started RattrapageApplication"

#### Terminal 2 - Frontend:
```bash
cd path/to/frontend
npm install        # First time only
npm start          # or npm run dev
```

### 5. Testing the Connection

#### Simple Test (Browser Console):
```javascript
fetch('http://localhost:8084/api/users')
  .then(res => res.json())
  .then(data => console.log(data))
  .catch(err => console.error(err));
```

#### Check CORS (Browser Console):
If you see CORS errors, check:
1. Backend is running on port 8084
2. Frontend is running on one of the allowed ports (3000, 5173, 4200, 8080)
3. WebConfig.java has the correct CORS configuration

### 6. Common Issues

#### Issue: "CORS policy blocked"
**Solution:** 
- Verify backend WebConfig.java has your frontend port
- Add your custom port if different:
  ```java
  .allowedOrigins("http://localhost:YOUR_PORT")
  ```

#### Issue: "Network Error" or "Failed to fetch"
**Solution:**
- Check backend is running: http://localhost:8084
- Check endpoint URL is correct
- Check browser console for detailed error

#### Issue: "401 Unauthorized"
**Solution:**
- Implement authentication in frontend
- Send authentication token/session with requests
- Check SecurityConfig.java for required authentication

#### Issue: "404 Not Found"
**Solution:**
- Verify endpoint path matches controller mapping
- Check if `/api` prefix is included
- Review controller files for exact paths

### 7. Security Considerations

For production:
1. Update CORS to allow only your production domain
2. Use HTTPS
3. Implement proper authentication (JWT, OAuth, etc.)
4. Don't expose sensitive endpoints without authentication
5. Validate all user inputs

### 8. Development Tips

1. **Use Browser DevTools:**
   - Network tab to see API calls
   - Console for errors
   - Application tab for storage/cookies

2. **API Testing Tools:**
   - Postman
   - Insomnia
   - Thunder Client (VS Code extension)

3. **Hot Reload:**
   - Backend: Spring DevTools (already configured)
   - Frontend: Usually enabled by default

4. **Logging:**
   - Backend: Check terminal for Spring Boot logs
   - Frontend: Use console.log() for debugging

---

## Quick Reference

**Backend:** http://localhost:8084
**Frontend:** http://localhost:3000 (or your port)
**API Base:** http://localhost:8084/api

**Start Order:** Backend first, then Frontend
**Stop:** Ctrl+C in both terminals
