// つばき鍼灸整骨院 ネット予約の記録用（Googleスプレッドシートの Apps Script に貼り付けて使う）
// ・予約ページから届いた予約を「予約」シートに1行ずつ追加
// ・窓口管理アプリから、合言葉つきで予約一覧を読み込める
var KEY = 'ここに合言葉';  // 窓口管理アプリに入れる合言葉（他人に教えない）

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents);
    getSheet_().appendRow([
      new Date(),
      "'" + (d.date1 || ''), "'" + (d.time1 || ''),
      d.name || '', d.kind || '', d.num ? "'" + d.num : '', d.tel ? "'" + d.tel : '',
      d.date2 ? "'" + d.date2 + ' ' + d.time2 : '',
      d.memo || '',
      ''
    ]);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  if (!e || !e.parameter || e.parameter.key !== KEY) {
    return ContentService.createTextOutput('ng');
  }
  var v = getSheet_().getDataRange().getDisplayValues();
  var rows = [];
  for (var i = 1; i < v.length; i++) {
    rows.push({ row: i + 1, ts: v[i][0], date: v[i][1], time: v[i][2], name: v[i][3], kind: v[i][4],
      num: v[i][5], tel: v[i][6], second: v[i][7], memo: v[i][8], note: v[i][9] });
  }
  return ContentService.createTextOutput(JSON.stringify({ rows: rows.slice(-500) }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('予約');
  if (!sh) {
    sh = ss.insertSheet('予約');
    sh.appendRow(['受付日時', '希望日', '時間', 'お名前', '来院', '診察券番号', '電話', '第2希望', 'ご相談', 'メモ']);
    sh.setFrozenRows(1);
  }
  return sh;
}

// 動作確認用：この関数を選んで「実行」すると、テストの1行が入ります
function test() {
  doPost({ postData: { contents: JSON.stringify({ name: 'テスト', kind: '2回目以降', num: '1', date1: '2026-12-10', time1: '10:00' }) } });
}
