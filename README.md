# Wedding Photo Uploader (Google Drive + Google Apps Script)

A zero-dependency, mobile-first webpage that lets wedding guests upload photos straight into your Google Drive folder—no Google sign-in and no redirect to Google Drive.

## 10-Minute Setup

### Step 1: Create your Google Drive folder
1. Go to [Google Drive](https://drive.google.com) and create a new folder (e.g. `Wedding Photos`).
2. Open the folder and copy its **Folder ID** from the browser address bar:
   ```
   https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz
                                          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                                                This is the ID
   ```

### Step 2: Deploy the Google Apps Script backend
1. Open [script.google.com](https://script.google.com) and click **New project**.
2. Delete the default `myFunction` code and paste everything from [`apps-script/Code.gs`](apps-script/Code.gs).
3. Replace `'YOUR_GOOGLE_DRIVE_FOLDER_ID'` with your Folder ID from Step 1.
   - *(Optional)* Set `PASSCODE` if you want guests to enter a short code from their table cards.
4. Click **Save** (floppy disk icon).
5. Click **Deploy > New deployment**.
6. Click the gear icon next to *Select type* and choose **Web app**.
7. Set:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
8. Click **Deploy** and authorize permissions when prompted.
   - If Google shows *"Google hasn't verified this app"*, click **Advanced > Go to [Project Name] (unsafe) > Allow**. (It's your own private script.)
9. Copy the **Web app URL** (it ends in `/exec`).
   - *Quick test:* Open that URL in a browser tab. You should see `{"ok":true,"message":"Wedding Photo Uploader API is live.","configured":true}`.

### Step 3: Connect & customize the webpage
1. Open [`index.html`](index.html) and edit the `CONFIG` block near the bottom:
   - Paste your Web App URL into `SCRIPT_URL`.
   - Change `COUPLE_NAMES` and `EVENT_SUBTITLE` to match your wedding.
   - If you set a `PASSCODE` in `Code.gs`, set `REQUIRE_PASSCODE: true`.
2. Double-click `index.html` (or open it in your browser) and upload a test photo—it should appear in your Google Drive folder within a few seconds!

### Step 4: Publish the webpage (2 minutes, free)
Pick whichever is fastest for you:
- **Netlify Drop (fastest, no Git needed):** Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag-and-drop this project folder (containing `index.html`). You immediately get a live HTTPS link.
- **GitHub Pages:** Push `index.html` to a GitHub repo and enable **Settings > Pages**.

Then turn the live URL into a QR code for your reception tables!

---

## Troubleshooting

- **I edited `Code.gs` and nothing changed:** In Apps Script, click **Deploy > Manage deployments > Edit (pencil icon) > Version: New version > Deploy**. Saving alone does not update the live Web App URL.
- **Uploads fail with an auth/permission error:** Make sure the Web App is deployed with **Execute as: Me** and **Who has access: Anyone** (not "Anyone with a Google account").
- **Where are guest names and notes saved?** Guest names are prefixed onto each filename (`YYYYMMDD-HHmmss_GuestName_photo.jpg`), and both the guest name and note are saved in the Drive file's **Description** (visible in Drive's right-hand Info panel).
