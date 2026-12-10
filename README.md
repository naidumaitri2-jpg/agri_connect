# Agri Connect v2

A responsive, integrated agriculture web app with eight individually designed service pages:

1. Direct produce sales
2. Farm equipment rental
3. Smart irrigation planner
4. Crop price insights
5. Crop health photo record
6. Storage and transport enquiries
7. Farm waste to value
8. Farm marketplace

## Run locally

1. Extract the ZIP.
2. Open this folder in VS Code.
3. Open Terminal in the project folder.
4. Install packages:

   ```bash
   npm install
   ```

5. (Optional) Create `.env` in the project root using `.env.example` as a template.
6. Start:

   ```bash
   npm run dev
   ```

7. Open http://localhost:5000

### Windows PowerShell note

If PowerShell blocks `npm.ps1`, run this once in the current terminal:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Alternatively use `npm.cmd install` and `npm.cmd run dev`.

## Demo mode

The web app can be explored even when MongoDB is not configured. Listing additions, crop observations and logistics enquiries use browser local storage in demo mode. These are not shared with other users and do not sync to MongoDB.

## MongoDB setup

1. Copy `.env.example` to a new file named `.env`.
2. Replace the `MONGODB_URI` placeholder with the Atlas connection string.
3. Replace the username and password placeholders with the database user's credentials.
4. Set `JWT_SECRET` to a long random secret.
5. Save and restart the server.

Never upload `.env` to GitHub or share the database password.

## Important feature status

This is a full-stack starter with a polished frontend, Express server, MongoDB models, demo interactions, and starter authentication/listing/request APIs. The eight services have dedicated frontend pages and user flows.

The following are not active integrations yet and must not be treated as live:
- Live prices from AGMARKNET or another official source
- AI crop disease identification
- IoT sensor readings or automatic irrigation control
- Real equipment reservations, transport dispatch or warehouse booking
- Payments, GPS tracking, SMS/WhatsApp notifications

Crop price rows are explicitly sample data. Crop health page is a photo-and-observation record, not a diagnosis tool. Irrigation planner is educational guidance from manually entered details.
