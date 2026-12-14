// GMWeChatMiniGames: the open data context template (a friend ranking). Copy it into a converted game with
//     python tools/gmwx_convert.py game.zip out --open-data opendata
// WeChat runs this file in its own sandbox (开放数据域): only here can a game read friends' scores, and nothing read
// here can go back to the game. It draws on the shared canvas, which the game shows with wechat_open_data_show
// (screenCanvas mode: a layer over the game).
//
// Messages from the game (wechat_open_data_post):
//   {"type":"friendRank","key":"score","title":"Friends"}           friends who played, best first
//   {"type":"groupRank","key":"score","shareTicket":"...","title":"Group"}   the group a share card was opened from
//   {"type":"close"}                                                  clears the canvas
// The value of `key` is WeChat's ranking format, written by the game with
//     wechat_cloud_set(json_stringify({ score: wechat_cloud_score_value(1200) }), cb)
// that is {"wxgame":{"score":1200,"update_time":...}}; a plain number as text works too.
// Change the drawing below to match your game.

var canvas = wx.getSharedCanvas();
var ctx = canvas.getContext('2d');
var last = null;       // the last list drawn, redrawn after a resize
var dpr = 1;

function scoreOf(kvList, key) {
  for (var i = 0; i < (kvList || []).length; i++) {
    if (kvList[i].key !== key) continue;
    var v = kvList[i].value;
    try {
      var o = JSON.parse(v);
      if (o && o.wxgame && typeof o.wxgame.score === 'number') return o.wxgame.score;
      if (typeof o === 'number') return o;
    } catch (e) { /* not JSON */ }
    var n = parseFloat(v);
    return isNaN(n) ? null : n;
  }
  return null;
}

function rows(data, key) {
  var list = [];
  (data || []).forEach(function (u) {
    var s = scoreOf(u.KVDataList, key);
    if (s !== null) list.push({ name: u.nickname || u.nickName || '?', avatarUrl: u.avatarUrl || '', score: s });
  });
  list.sort(function (a, b) { return b.score - a.score; });
  return list;
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function draw(title, list, message) {
  last = { title: title, list: list, message: message };
  var W = canvas.width, H = canvas.height, u = dpr;
  ctx.clearRect(0, 0, W, H);
  if (W === 0 || H === 0) return;
  ctx.fillStyle = 'rgba(20, 24, 32, 0.92)';
  roundRect(0, 0, W, H, 12 * u); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold ' + Math.round(20 * u) + 'px sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(title, W / 2, 26 * u);
  if (message) {
    ctx.font = Math.round(15 * u) + 'px sans-serif';
    ctx.fillStyle = '#b0b8c8';
    ctx.fillText(message, W / 2, H / 2);
    return;
  }
  var rowH = 44 * u, top = 52 * u, max = Math.max(0, Math.floor((H - top - 8 * u) / rowH));
  for (var i = 0; i < Math.min(list.length, max); i++) {
    var y = top + i * rowH;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(8 * u, y, W - 16 * u, rowH); }
    ctx.textAlign = 'left';
    ctx.fillStyle = i === 0 ? '#ffd24a' : i === 1 ? '#d8dee9' : i === 2 ? '#e0a070' : '#8890a0';
    ctx.font = 'bold ' + Math.round(17 * u) + 'px sans-serif';
    ctx.fillText(String(i + 1), 20 * u, y + rowH / 2);
    drawAvatar(list[i].avatarUrl, 52 * u, y + 6 * u, rowH - 12 * u);
    ctx.fillStyle = '#ffffff';
    ctx.font = Math.round(16 * u) + 'px sans-serif';
    ctx.fillText(clip(list[i].name, W - 200 * u), 92 * u, y + rowH / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#7fe0a0';
    ctx.font = 'bold ' + Math.round(17 * u) + 'px sans-serif';
    ctx.fillText(String(list[i].score), W - 20 * u, y + rowH / 2);
  }
}

function clip(text, width) {
  if (ctx.measureText(text).width <= width) return text;
  while (text.length > 1 && ctx.measureText(text + '…').width > width) text = text.slice(0, -1);
  return text + '…';
}

// avatars: WeChat's own CDN images are allowed here; each loads once, then the list is drawn again
var avatars = {};
function drawAvatar(url, x, y, size) {
  ctx.fillStyle = '#3a4252';
  ctx.fillRect(x, y, size, size);
  if (!url) return;
  var a = avatars[url];
  if (!a) {
    a = avatars[url] = { img: wx.createImage(), ok: false };
    a.img.onload = function () { a.ok = true; if (last) draw(last.title, last.list, last.message); };
    a.img.src = url;
    return;
  }
  if (a.ok) ctx.drawImage(a.img, x, y, size, size);
}

wx.onMessage(function (m) {
  if (!m || typeof m !== 'object') return;
  var key = m.key || 'score';
  if (m.type === 'gmwx_show') { dpr = m.pixelRatio || 1; if (last) draw(last.title, last.list, last.message); return; }
  if (m.type === 'gmwx_hide' || m.type === 'close') { last = null; ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
  if (m.type === 'friendRank') {
    draw(m.title || 'Friends', [], 'Loading…');
    wx.getFriendCloudStorage({
      keyList: [key],
      success: function (res) {
        var list = rows(res.data, key);
        draw(m.title || 'Friends', list, list.length ? '' : 'No friend has played yet');
      },
      fail: function (err) { draw(m.title || 'Friends', [], 'Could not load (' + (err && err.errMsg || 'error') + ')'); }
    });
    return;
  }
  if (m.type === 'groupRank') {
    if (!m.shareTicket) { draw(m.title || 'Group', [], 'Open the game from a group share card'); return; }
    draw(m.title || 'Group', [], 'Loading…');
    wx.getGroupCloudStorage({
      shareTicket: m.shareTicket, keyList: [key],
      success: function (res) { var list = rows(res.data, key); draw(m.title || 'Group', list, list.length ? '' : 'Nobody here has played yet'); },
      fail: function (err) { draw(m.title || 'Group', [], 'Could not load (' + (err && err.errMsg || 'error') + ')'); }
    });
  }
});
