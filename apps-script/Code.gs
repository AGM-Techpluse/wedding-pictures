/**
 * Wedding Photo Uploader — Google Apps Script Backend
 *
 * SETUP:
 * 1. Create a folder in Google Drive for the wedding photos.
 * 2. Open the folder and copy its ID from the URL:
 *    https://drive.google.com/drive/folders/THIS_PART_IS_THE_FOLDER_ID
 * 3. Replace 'YOUR_GOOGLE_DRIVE_FOLDER_ID' below with that ID.
 * 4. Click Deploy > New deployment > Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL into index.html (SCRIPT_URL).
 */

const FOLDER_ID = 'https://drive.google.com/drive/folders/1fJ61qrB0NUwLzYAoVEt5K89_F26cKlBB?usp=sharing';

// Optional: set a simple passcode if you want to restrict uploads (leave empty '' to disable)
const PASSCODE = '';

// Max decoded file size in bytes (25 MB)
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

function doGet() {
  return jsonResponse({
    ok: true,
    message: 'Wedding Photo Uploader API is live.',
    configured: FOLDER_ID !== 'YOUR_GOOGLE_DRIVE_FOLDER_ID',
  });
}

function doPost(e) {
  try {
    if (FOLDER_ID === 'YOUR_GOOGLE_DRIVE_FOLDER_ID') {
      return jsonResponse({
        ok: false,
        error: 'Server is not configured yet (missing FOLDER_ID).',
      });
    }

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Empty request body.' });
    }

    const payload = JSON.parse(e.postData.contents);

    if (PASSCODE && payload.passcode !== PASSCODE) {
      return jsonResponse({ ok: false, error: 'Invalid event passcode.' });
    }

    if (!payload.data || !payload.filename) {
      return jsonResponse({ ok: false, error: 'Missing file data or filename.' });
    }

    const mimeType = payload.mimeType || 'image/jpeg';
    if (!mimeType.startsWith('image/')) {
      return jsonResponse({ ok: false, error: 'Only image files are allowed.' });
    }

    const bytes = Utilities.base64Decode(payload.data);
    if (bytes.length > MAX_FILE_SIZE_BYTES) {
      return jsonResponse({ ok: false, error: 'File exceeds the 25 MB limit.' });
    }

    const folder = DriveApp.getFolderById(FOLDER_ID);
    const finalName = buildFilename(payload.guestName, payload.filename);
    const blob = Utilities.newBlob(bytes, mimeType, finalName);
    const file = folder.createFile(blob);

    // Save guest name & caption in the Drive file's description metadata
    const details = [];
    if (payload.guestName && payload.guestName.trim()) {
      details.push('Uploaded by: ' + payload.guestName.trim());
    }
    if (payload.caption && payload.caption.trim()) {
      details.push('Note: ' + payload.caption.trim());
    }
    if (details.length > 0) {
      file.setDescription(details.join('\n'));
    }

    return jsonResponse({
      ok: true,
      fileId: file.getId(),
      fileName: finalName,
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : 'Unexpected upload error.',
    });
  }
}

function buildFilename(guestName, originalFilename) {
  const timestamp = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone(),
    'yyyyMMdd-HHmmss'
  );
  const cleanOriginal = String(originalFilename || 'photo.jpg')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(-80);

  const cleanGuest = String(guestName || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 30);

  return cleanGuest
    ? timestamp + '_' + cleanGuest + '_' + cleanOriginal
    : timestamp + '_' + cleanOriginal;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
