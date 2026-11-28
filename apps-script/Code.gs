/**
 * Keedsflix Campus Kangar Jaya - API sistem yuran pelajar
 *
 * Tampal skrip ini dalam Google Sheet: Extensions > Apps Script.
 * Tukar PIN di bawah SEBELUM deploy. Jangan commit PIN sebenar ke GitHub.
 */

// ====== TUKAR PIN INI ======
const PIN = 'TUKAR-PIN-INI';
// ===========================

const SHEET_NAME = 'Pelajar';
const TRASH_NAME = 'Dipadam';
const CONFIG_NAME = 'Tetapan';
const HEAD = [
  'ID', 'Dikemas kini', 'Dikemas kini oleh', 'Nama', 'Umur', 'Program', 'Jenis', 'Pakej', 'Telefon',
  'Yuran Tahunan (RM)', 'Bulan Pertama (RM)', 'Jumlah Perlu (RM)', 'Dibayar (RM)', 'Baki (RM)', 'Status',
  'Ansuran Seterusnya (RM)', 'Tarikh Ansuran', 'Ansuran Lewat', 'DATA (jangan ubah)'
];
const DATA_IDX = HEAD.length - 1; // indeks lajur DATA (0-based)

function doGet() {
  return json_({ ok: true, msg: 'API Keedsflix aktif' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const cache = CacheService.getScriptCache();
    const fails = Number(cache.get('fails') || 0);
    if (fails >= 10) return json_({ ok: false, error: 'LOCK' });
    if (String(req.pin) !== String(PIN)) {
      cache.put('fails', String(fails + 1), 600);
      return json_({ ok: false, error: 'PIN' });
    }
    cache.remove('fails');
    switch (req.action) {
      case 'list': return json_(list_());
      case 'save': return json_(save_(req));
      case 'delete': return json_(delete_(req));
      case 'import': return json_(import_(req));
      case 'saveConfig': return json_(saveConfig_(req));
      default: return json_({ ok: false, error: 'Aksi tidak dikenali' });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) { }
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (head) {
      sh.appendRow(head);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#1f45c4').setFontColor('#ffffff');
    }
    if (name === SHEET_NAME) {
      // Lajur teks supaya tarikh dan no. telefon tidak ditukar oleh Sheets
      ['A:A', 'B:C', 'D:D', 'I:I', 'Q:Q', 'S:S'].forEach(function (r) { sh.getRange(r).setNumberFormat('@'); });
      sh.setColumnWidth(4, 260);
      sh.hideColumns(1);
    }
  }
  return sh;
}

function rows_() {
  const sh = sheet_(SHEET_NAME, HEAD);
  const last = sh.getLastRow();
  if (last < 2) return { sh: sh, vals: [] };
  return { sh: sh, vals: sh.getRange(2, 1, last - 1, HEAD.length).getValues() };
}

function line_(s, row, now, who) {
  row = row || {};
  return [
    s.id, now, who || '', row.name || s.name || '', row.age || '', row.prog || '', row.type || '', row.pkg || '', row.phone || '',
    row.annual, row.m1, row.total, row.paid, row.out, row.status || '',
    row.nextAmt === undefined ? '' : row.nextAmt, row.nextDue || '', row.late || 0,
    JSON.stringify(s)
  ];
}

function list_() {
  const r = rows_();
  const students = [];
  r.vals.forEach(function (v) {
    try {
      const s = JSON.parse(v[DATA_IDX]);
      s.id = String(v[0]);
      s.updatedAt = String(v[1]);
      s.updatedBy = String(v[2]);
      students.push(s);
    } catch (e) { }
  });
  let config = null;
  try {
    const raw = sheet_(CONFIG_NAME, null).getRange('A1').getValue();
    if (raw) config = JSON.parse(raw);
  } catch (e) { }
  return { ok: true, students: students, config: config };
}

function save_(req) {
  const s = req.student;
  if (!s || !s.id) return { ok: false, error: 'Data tidak sah' };
  const r = rows_();
  const idx = r.vals.findIndex(function (v) { return String(v[0]) === String(s.id); });
  if (idx >= 0) {
    const curUpd = String(r.vals[idx][1]);
    if ((req.base || '') !== curUpd) {
      return { ok: false, conflict: true, by: String(r.vals[idx][2]), at: curUpd };
    }
  }
  const now = new Date().toISOString();
  s.updatedAt = now;
  s.updatedBy = req.who || '';
  const line = line_(s, req.row, now, req.who);
  if (idx >= 0) r.sh.getRange(idx + 2, 1, 1, HEAD.length).setValues([line]);
  else r.sh.appendRow(line);
  return { ok: true, updatedAt: now };
}

function delete_(req) {
  const r = rows_();
  const idx = r.vals.findIndex(function (v) { return String(v[0]) === String(req.id); });
  if (idx < 0) return { ok: true };
  const trash = sheet_(TRASH_NAME, ['Dipadam pada', 'Dipadam oleh', 'Nama', 'DATA']);
  trash.appendRow([new Date().toISOString(), req.who || '', r.vals[idx][3], r.vals[idx][DATA_IDX]]);
  r.sh.deleteRow(idx + 2);
  return { ok: true };
}

function import_(req) {
  const items = req.items || [];
  const r = rows_();
  const ids = {};
  r.vals.forEach(function (v) { ids[String(v[0])] = true; });
  const now = new Date().toISOString();
  let added = 0;
  items.forEach(function (it) {
    const s = it.student;
    if (!s || !s.id || ids[String(s.id)]) return;
    s.updatedAt = now;
    s.updatedBy = req.who || '';
    r.sh.appendRow(line_(s, it.row, now, req.who));
    ids[String(s.id)] = true;
    added++;
  });
  return { ok: true, added: added };
}

function saveConfig_(req) {
  const sh = sheet_(CONFIG_NAME, null);
  const cell = sh.getRange('A1');
  cell.setNumberFormat('@');
  cell.setValue(JSON.stringify(req.config || {}));
  return { ok: true };
}
