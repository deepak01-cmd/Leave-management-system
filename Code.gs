const SHEET_NAME     = "Form Responses 1";           // Your sheet tab name
const SPREADSHEET_ID = "1qXUSNTY8ZxZ--8oyjqbHtR08XG6PaU74zhM-46cE7Xo"; // From your Sheet URL
const WEB_APP_URL    = "https://script.google.com/macros/s/AKfycbzb4OyOD0bnKqMPcVeL9vwaOP7CwB8xDU5cqKIQDpMpD5QnaeJik9Bwb1yEFT79OylB/exec";   // From Deploy → Manage deployments
// =======================================================

// Triggered when employee submits the form
function onFormSubmit(e) {
  try {
    const ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME);
    const row   = e.range.getRow();
    const data  = sheet.getRange(row, 1, 1, 9).getValues()[0];

    const employeeName  = data[1]; // Column B
    const employeeEmail = data[2]; // Column C
    const managerEmail  = data[3]; // Column D
    const leaveType     = data[4]; // Column E
    const startDate     = data[5]; // Column F
    const endDate       = data[6]; // Column G
    const reason        = data[7]; // Column H

    const approveUrl = `${WEB_APP_URL}?action=approve&row=${row}`;
    const rejectUrl  = `${WEB_APP_URL}?action=reject&row=${row}`;

    const subject = `Leave Request from ${employeeName}: ${leaveType}`;
    const body =
`Hi,

${employeeName} has submitted a leave request. Details below:

Employee Email : ${employeeEmail}
Leave Type     : ${leaveType}
Start Date     : ${startDate}
End Date       : ${endDate}
Reason         : ${reason}

Please click one of the links below to respond:

✅ APPROVE: ${approveUrl}

❌ REJECT:  ${rejectUrl}

— Leave Approval System`;

    GmailApp.sendEmail(managerEmail, subject, body);

    // Set status to Pending in Column I
    sheet.getRange(row, 9).setValue("Pending");
    SpreadsheetApp.flush();

    Logger.log("Manager email sent to: " + managerEmail);

  } catch(err) {
    // Email yourself if something breaks
    GmailApp.sendEmail(
      Session.getActiveUser().getEmail(),
      "Leave Script Error — onFormSubmit",
      err.toString() + "\n\nStack:\n" + err.stack
    );
    Logger.log("ERROR: " + err.toString());
  }
}

// Runs when manager clicks Approve or Reject link
function doGet(e) {
  try {
    const action = e.parameter.action;
    const row    = parseInt(e.parameter.row);

    if (!action || !row) {
      return ContentService.createTextOutput("❌ Invalid request — missing action or row.");
    }

    const ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME);

    if (!sheet) {
      return ContentService.createTextOutput("❌ Sheet not found: " + SHEET_NAME);
    }

    const data = sheet.getRange(row, 1, 1, 9).getValues()[0];

    const employeeName  = data[1]; // Column B
    const employeeEmail = data[2]; // Column C
    const leaveType     = data[4]; // Column E
    const startDate     = data[5]; // Column F
    const endDate       = data[6]; // Column G

    const status = (action === "approve") ? "Approved" : "Rejected";

    // Update Status column (Column I = 9)
    sheet.getRange(row, 9).setValue(status);
    SpreadsheetApp.flush(); // force write immediately

    // Notify employee
    const subject = `Your leave request has been ${status}`;
    const body =
`Hi ${employeeName},

Your ${leaveType} leave request from ${startDate} to ${endDate} has been ${status}.

Regards,
Leave Approval System`;

    GmailApp.sendEmail(employeeEmail, subject, body);

    Logger.log(`Row ${row} marked as ${status}. Employee notified at ${employeeEmail}`);

    return ContentService.createTextOutput(`✅ Leave ${status} successfully. You can close this tab.`);

  } catch(err) {
    Logger.log("ERROR in doGet: " + err.toString());
    return ContentService.createTextOutput("❌ Error: " + err.toString());
  }
}

// Run this manually to test without submitting a form
function testManually() {
  try {
    const ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME);
    const lastRow = sheet.getLastRow();

    Logger.log("Sheet found: " + sheet.getName());
    Logger.log("Testing with row: " + lastRow);

    const fakeEvent = { range: sheet.getRange(lastRow, 1) };
    onFormSubmit(fakeEvent);

    Logger.log("Test completed — check your manager inbox.");
  } catch(err) {
    Logger.log("Test ERROR: " + err.toString());
  }
}