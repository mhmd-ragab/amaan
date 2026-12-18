/**
 * أمان لكاميرات المراقبة — استقبال الليدز من الموقع
 *
 * بيتحط في: الشيت → Extensions → Apps Script
 * بعد اللزق: Save، وبعدين شغّل الدالة setupTrigger مرة واحدة (Run).
 */

// لو السكريبت مش مربوط بالشيت، حط رقم الشيت هنا. لو مربوط سيبه فاضي.
var SHEET_ID = '';
var LEADS_SHEET = 'Leads';
var SUMMARY_SHEET = 'ملخص';

function doPost(e) {
  try {
    var data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = {};
      }
    }
    if (!data.name && e && e.parameter) {
      data = e.parameter;
    }
    appendLead(data);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doGet() {
  return json({ ok: true, service: 'amaan-leads' });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function getSpreadsheet() {
  if (SHEET_ID) return SpreadsheetApp.openById(SHEET_ID);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('افتح السكريبت من داخل الشيت (Extensions → Apps Script) أو حط SHEET_ID.');
  return ss;
}

function getLeadsSheet() {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(LEADS_SHEET);
  if (!sheet) sheet = createLeadsSheet(ss);
  return sheet;
}

function createLeadsSheet(ss) {
  var sheet = ss.insertSheet(LEADS_SHEET);
  sheet.appendRow(['التاريخ والوقت', 'الاسم', 'الموبايل', 'المنطقة', 'محتاج إيه', 'ملاحظات', 'الصفحة']);
  sheet.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground('#0a2347').setFontColor('#ffffff');
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(1, 160);
  sheet.setColumnWidth(2, 160);
  sheet.setColumnWidth(3, 130);
  sheet.setColumnWidth(4, 110);
  sheet.setColumnWidth(5, 150);
  sheet.setColumnWidth(6, 240);
  return sheet;
}

function appendLead(data) {
  var sheet = getLeadsSheet();
  sheet.appendRow([
    new Date(),
    String(data.name || '').slice(0, 120),
    String(data.phone || '').slice(0, 30),
    String(data.area || '').slice(0, 60),
    String(data.need || '').slice(0, 60),
    String(data.note || '').slice(0, 500),
    String(data.page || '').slice(0, 300)
  ]);
}

/** بيتشغّل كل 6 ساعات: يحدّث تاب الملخص */
function refreshSummary() {
  var ss = getSpreadsheet();
  var leads = getLeadsSheet();
  var values = leads.getDataRange().getValues();
  var rows = values.length > 1 ? values.slice(1) : [];

  var byArea = {};
  var byNeed = {};
  var today = 0;
  var now = new Date();
  rows.forEach(function (row) {
    var area = String(row[3] || 'غير محدد');
    var need = String(row[4] || 'غير محدد');
    byArea[area] = (byArea[area] || 0) + 1;
    byNeed[need] = (byNeed[need] || 0) + 1;
    var when = row[0];
    if (when instanceof Date && when.toDateString() === now.toDateString()) today += 1;
  });

  var sheet = ss.getSheetByName(SUMMARY_SHEET);
  if (!sheet) sheet = ss.insertSheet(SUMMARY_SHEET);
  sheet.clear();

  var tz = Session.getScriptTimeZone();
  sheet.getRange(1, 1).setValue('آخر تحديث').setFontWeight('bold');
  sheet.getRange(1, 2).setValue(Utilities.formatDate(now, tz, 'yyyy-MM-dd HH:mm'));
  sheet.getRange(2, 1).setValue('إجمالي الليدز').setFontWeight('bold');
  sheet.getRange(2, 2).setValue(rows.length);
  sheet.getRange(3, 1).setValue('ليدز النهاردة').setFontWeight('bold');
  sheet.getRange(3, 2).setValue(today);

  var row = 5;
  sheet.getRange(row, 1).setValue('حسب المنطقة').setFontWeight('bold');
  row += 1;
  Object.keys(byArea).sort().forEach(function (key) {
    sheet.getRange(row, 1).setValue(key);
    sheet.getRange(row, 2).setValue(byArea[key]);
    row += 1;
  });

  row += 1;
  sheet.getRange(row, 1).setValue('حسب الطلب').setFontWeight('bold');
  row += 1;
  Object.keys(byNeed).sort().forEach(function (key) {
    sheet.getRange(row, 1).setValue(key);
    sheet.getRange(row, 2).setValue(byNeed[key]);
    row += 1;
  });

  sheet.getRange(1, 1, 1, 2).setBackground('#0a2347').setFontColor('#ffffff');
  sheet.setColumnWidth(1, 180);
  sheet.setColumnWidth(2, 180);
}

/** شغّلها مرة واحدة: تعمل تريجر كل 6 ساعات */
function setupTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function (trigger) {
    if (trigger.getHandlerFunction() === 'refreshSummary') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  ScriptApp.newTrigger('refreshSummary').timeBased().everyHours(6).create();
  refreshSummary();
  return 'تم — الملخص هيتحدث كل 6 ساعات.';
}
