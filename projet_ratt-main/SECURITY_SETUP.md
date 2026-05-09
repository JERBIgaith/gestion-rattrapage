# Security Setup Guide

## ⚠️ IMPORTANT: API Key Security

Your Gemini API key was previously exposed in the codebase. Follow these steps immediately:

### 1. Rotate Your API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Delete the old API key: `AIzaSyDKCzCZH14sm-_q8aT3lS7TZoEGQotsh9o`
3. Generate a new API key

### 2. Set Up Environment Variables

#### For Local Development (Windows):

**Option A: Using System Environment Variables**
1. Open System Properties → Advanced → Environment Variables
2. Add new User or System variables:
   - `GEMINI_API_KEY` = your_new_api_key
   - `DB_PASSWORD` = your_database_password

**Option B: Using .env file (with Spring Boot)**
1. Create a `.env` file in the project root (already in .gitignore)
2. Add your credentials:
   ```
   GEMINI_API_KEY=your_new_api_key_here
   DB_PASSWORD=your_database_password
   ```
3. Use a library like `spring-boot-dotenv` to load .env files

**Option C: Using IDE (Eclipse/IntelliJ)**
1. Right-click project → Run As → Run Configurations
2. Go to Environment tab
3. Add variables:
   - `GEMINI_API_KEY` = your_new_api_key
   - `DB_PASSWORD` = your_database_password

#### For Production:
- Use your hosting platform's environment variable configuration
- Never commit credentials to version control

### 3. Verify Configuration
Run the application and check that it reads the environment variables correctly:
```bash
./mvnw spring-boot:run
```

### 4. Clean Git History (If Key Was Committed)
If the API key was already committed to Git:
```bash
# WARNING: This rewrites history. Coordinate with your team first.
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch src/main/resources/application.properties" \
  --prune-empty --tag-name-filter cat -- --all

# Force push (use with caution)
git push origin --force --all
```

## Best Practices
- ✅ Always use environment variables for sensitive data
- ✅ Keep `.env` files in `.gitignore`
- ✅ Use `.env.example` as a template (safe to commit)
- ✅ Rotate API keys regularly
- ✅ Use different keys for development and production
- ❌ Never commit API keys, passwords, or tokens
- ❌ Never share credentials in chat, email, or documentation
