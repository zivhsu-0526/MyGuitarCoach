/**
 * MyGuitarCoach 後端：Google Apps Script Web App。
 * 綁定在一份 Google Sheet 上，驗證 Google ID token 後讀寫使用者資料。
 * 部署方式見 docs/SETUP.md。
 *
 * 需要在「專案設定 → 指令碼屬性」設定：
 *   GOOGLE_CLIENT_ID = 你的 OAuth Client ID
 */

var SHEETS = {
  Users: ['userId', 'email', 'nickname', 'createdAt', 'lastLoginAt'],
  Progress: ['userId', 'unitId', 'status', 'quizScore', 'bestBpm', 'passedAt', 'updatedAt'],
  PracticeLog: ['userId', 'date', 'unitId', 'learnMinutes', 'practiceMinutes', 'bpm', 'selfRating'],
};
var NICKNAME_MAX = 20;

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var req = JSON.parse(e.postData.contents);
    var user = verifyIdToken(req.idToken);
    lock.waitLock(20000);
    var handler = ACTIONS[req.action];
    if (!handler) throw new Error('未知的 action');
    return json({ ok: true, data: handler(user, req) });
  } catch (err) {
    return json({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json({ ok: true, data: 'MyGuitarCoach API' });
}

var ACTIONS = {
  load: function (user) {
    return {
      profile: upsertUser(user),
      progress: readProgress(user.userId),
      practiceDates: readPracticeDates(user.userId),
    };
  },
  updateNickname: function (user, req) {
    var nickname = cleanNickname(req.nickname);
    var found = findUser(user.userId);
    if (!found) throw new Error('找不到使用者');
    found.sheet.getRange(found.row, 3).setValue(nickname);
    return { nickname: nickname };
  },
  saveProgress: function (user, req) {
    return saveProgress(user.userId, req);
  },
  logPractice: function (user, req) {
    return logPractice(user.userId, req);
  },
};

/** 向 Google 驗證 ID token，確認是發給本網站的。失敗一律丟 'AUTH'。 */
function verifyIdToken(idToken) {
  var clientId = PropertiesService.getScriptProperties().getProperty('GOOGLE_CLIENT_ID');
  if (!clientId) throw new Error('伺服器尚未設定 GOOGLE_CLIENT_ID');
  if (!idToken) throw new Error('AUTH');
  var res = UrlFetchApp.fetch(
    'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken),
    { muteHttpExceptions: true }
  );
  if (res.getResponseCode() !== 200) throw new Error('AUTH');
  var info = JSON.parse(res.getContentText());
  var issOk = info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com';
  if (info.aud !== clientId || !issOk || Number(info.exp) * 1000 < Date.now() || !info.sub) {
    throw new Error('AUTH');
  }
  return { userId: String(info.sub), email: info.email || '', name: info.name || info.email || '吉他手' };
}

function cleanNickname(raw) {
  var name = String(raw == null ? '' : raw).trim();
  if (!name) throw new Error('暱稱不能是空白');
  if (Array.from(name).length > NICKNAME_MAX) throw new Error('暱稱最多 ' + NICKNAME_MAX + ' 個字');
  if (/^[=+\-@]/.test(name)) throw new Error('暱稱不能以 = + - @ 開頭');
  return name;
}

/** 取得工作表；不存在就建立，並把欄位設成純文字（避免長數字 ID 失真）。 */
function getSheet(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    var headers = SHEETS[name];
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, sheet.getMaxRows(), headers.length).setNumberFormat('@');
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function dataRows(sheet, width) {
  var last = sheet.getLastRow();
  return last < 2 ? [] : sheet.getRange(2, 1, last - 1, width).getDisplayValues();
}

function findUser(userId) {
  var sheet = getSheet('Users');
  var rows = dataRows(sheet, SHEETS.Users.length);
  for (var i = 0; i < rows.length; i++) {
    if (rows[i][0] === userId) return { sheet: sheet, row: i + 2, values: rows[i] };
  }
  return null;
}

function upsertUser(user) {
  var now = new Date().toISOString();
  var found = findUser(user.userId);
  if (found) {
    found.sheet.getRange(found.row, 2).setValue(user.email);
    found.sheet.getRange(found.row, 5).setValue(now);
    return { userId: user.userId, email: user.email, nickname: found.values[2], createdAt: found.values[3] };
  }
  var nickname = Array.from(user.name.replace(/^[=+\-@\s]+/, '') || '吉他手').slice(0, NICKNAME_MAX).join('');
  getSheet('Users').appendRow([user.userId, user.email, nickname, now, now]);
  return { userId: user.userId, email: user.email, nickname: nickname, createdAt: now };
}

function toEntry(r) {
  return {
    unitId: r[1],
    status: r[2],
    quizScore: r[3] === '' ? null : Number(r[3]),
    bestBpm: r[4] === '' ? null : Number(r[4]),
    passedAt: r[5] || null,
    updatedAt: r[6],
  };
}

function readProgress(userId) {
  return dataRows(getSheet('Progress'), SHEETS.Progress.length)
    .filter(function (r) { return r[0] === userId; })
    .map(toEntry);
}

function optionalNumber(v, min, max) {
  if (v == null || v === '') return null;
  var n = Number(v);
  if (!isFinite(n) || n < min || n > max) throw new Error('數值超出範圍');
  return n;
}

function saveProgress(userId, req) {
  var unitId = String(req.unitId || '');
  if (!/^[A-Za-z0-9:_-]{1,40}$/.test(unitId)) throw new Error('unitId 格式錯誤');
  if (req.status !== 'in_progress' && req.status !== 'passed') throw new Error('status 格式錯誤');
  var quizScore = optionalNumber(req.quizScore, 0, 100);
  var bestBpm = optionalNumber(req.bestBpm, 1, 400);

  var sheet = getSheet('Progress');
  var rows = dataRows(sheet, SHEETS.Progress.length);
  var now = new Date().toISOString();
  var rowIndex = -1;
  var old = null;
  for (var i = 0; i < rows.length; i++) {
    if (rows[i][0] === userId && rows[i][1] === unitId) {
      rowIndex = i + 2;
      old = toEntry(rows[i]);
      break;
    }
  }
  // 已通過的單元不會被改回進行中；BPM 只保留最高紀錄。
  var entry = {
    unitId: unitId,
    status: old && old.status === 'passed' ? 'passed' : req.status,
    quizScore: quizScore != null ? quizScore : old ? old.quizScore : null,
    bestBpm: Math.max(bestBpm || 0, (old && old.bestBpm) || 0) || null,
    passedAt: (old && old.passedAt) || (req.status === 'passed' ? now : null),
    updatedAt: now,
  };
  var values = [userId, entry.unitId, entry.status,
    entry.quizScore == null ? '' : entry.quizScore,
    entry.bestBpm == null ? '' : entry.bestBpm,
    entry.passedAt || '', entry.updatedAt];
  if (rowIndex > 0) sheet.getRange(rowIndex, 1, 1, values.length).setValues([values]);
  else sheet.appendRow(values);
  return entry;
}

function readPracticeDates(userId) {
  var seen = {};
  dataRows(getSheet('PracticeLog'), SHEETS.PracticeLog.length).forEach(function (r) {
    if (r[0] === userId) seen[r[1]] = true;
  });
  return Object.keys(seen).sort();
}

function logPractice(userId, req) {
  var date = String(req.date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('date 格式錯誤');
  var unitId = String(req.unitId || '');
  if (!/^[A-Za-z0-9:_-]{1,40}$/.test(unitId)) throw new Error('unitId 格式錯誤');
  if (['easy', 'ok', 'hard'].indexOf(req.selfRating) < 0) throw new Error('selfRating 格式錯誤');
  getSheet('PracticeLog').appendRow([
    userId, date, unitId,
    optionalNumber(req.learnMinutes, 0, 600) || 0,
    optionalNumber(req.practiceMinutes, 0, 600) || 0,
    optionalNumber(req.bpm, 1, 400) || '',
    req.selfRating,
  ]);
  return { date: date };
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
