/**
 * Bind this Apps Script project to the Google Sheet that should receive enquiries.
 * Add a Script Property named WEBHOOK_SECRET before deploying as a web app.
 */
function doPost(event) {
  var lock = LockService.getScriptLock();

  try {
    var data = JSON.parse((event && event.postData && event.postData.contents) || '{}');
    var expectedSecret = PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET');

    if (!expectedSecret || data.secret !== expectedSecret) {
      return jsonResponse({ ok: false, message: 'Unauthorized.' });
    }

    lock.waitLock(10000);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Admission Enquiries');
    if (!sheet) {
      sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('Admission Enquiries');
    }

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Submission Date & Time',
        'Parent Name',
        'Child Name',
        'Mobile Number',
        'Email Address',
        'Program Interested In',
        'Message'
      ]);
      var header = sheet.getRange(1, 1, 1, 7);
      header.setBackground('#017F81').setFontColor('#FFFFFF').setFontWeight('bold');
      sheet.setFrozenRows(1);
      sheet.setColumnWidths(1, 7, 170);
      sheet.setColumnWidth(7, 360);
    }

    sheet.appendRow([
      new Date(data.submittedAt || new Date().toISOString()),
      safeText(data.parentName),
      safeText(data.childName || ''),
      safeText(data.mobile),
      safeText(data.email),
      safeText(data.program),
      safeText(data.message)
    ]);

    var row = sheet.getLastRow();
    sheet.getRange(row, 1).setNumberFormat('dd-mmm-yyyy hh:mm:ss');
    sheet.getRange(row, 1, 1, 7).setVerticalAlignment('top').setWrap(true);

    return jsonResponse({ ok: true });
  } catch (error) {
    return jsonResponse({ ok: false, message: 'Unable to save the enquiry.' });
  } finally {
    try { lock.releaseLock(); } catch (ignored) {}
  }
}

function safeText(value) {
  var text = String(value == null ? '' : value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
