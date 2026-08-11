/* ============================================================
   移动端 · 快快绿通车查验端 —— Module 7
   车辆检查 / 当班记录 / 交班 / 个人中心
   结构：#m_topbar 固定头部，#m_view 滚动内容
   ============================================================ */
(function () {
  const $ = (s) => document.querySelector(s);
  const topbar = $('#m_topbar');
  const view = $('#m_view');
  const TABS = [
    { id: 'check', name: '车辆检查', icon: 'car' },
    { id: 'shift', name: '当班记录', icon: 'clipboard' },
    { id: 'handover', name: '交班', icon: 'handshake' },
    { id: 'profile', name: '我的', icon: 'user' },
  ];
  const state = { tab: 'check', detail: null, concl: null };

  window.App = {
    scan() { toast('原型演示：调起扫码 / 车牌识别'); },
    back() { state.detail = null; render(); },
    addPhoto() {
      const c = $('#ph_count'); const n = (+c.textContent + 1);
      c.textContent = n + ' 张';
      const grid = $('#ph_grid'); const add = grid.querySelector('.add');
      const ph = document.createElement('div'); ph.className = 'ph'; ph.innerHTML = Icon('image');
      grid.insertBefore(ph, add);
      toast('已拍摄 1 张取证照片');
    },
    pickConcl(e) {
      state.concl = +e.currentTarget.dataset.v;
      $('#concl').querySelectorAll('.opt').forEach(o => o.classList.remove('is-on'));
      e.currentTarget.classList.add('is-on');
    },
    submitCheck(plate) {
      if (!state.concl) { toast('请先选择查验结论'); return; }
      const idx = M.mobile.vehicles.findIndex(x => x.plate === plate);
      if (idx >= 0) M.mobile.vehicles.splice(idx, 1);
      toast('查验结论已提交并同步后端');
      state.detail = null; render();
    },
    doHandover() { toast('交班完成，已同步稽查管理端'); },
  };

  function aiRiskScore(plate, goods, weight) {
    const s = (plate || '') + (goods || '') + (weight || '');
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return 12 + (h % 80); // 12–91，按车牌+货物稳定可复现，去掉原 includes('21') 误判
  }
  function toast(msg) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(16,24,40,.9);color:#fff;padding:12px 20px;border-radius:10px;font-size:14px;z-index:99;';
    $('.phone').appendChild(t);
    setTimeout(() => t.remove(), 1600);
  }
  function top(title, rightHtml = '') {
    return `<div class="m-topbar-inner">${Icon(TABS.find(t => t.id === state.tab).icon)}<span>${title}</span><span class="spacer"></span>${rightHtml}</div>`;
  }
  function renderTabbar() {
    $('#m_tabbar').innerHTML = TABS.map(t =>
      `<div class="m-tab ${state.tab === t.id ? 'is-active' : ''}" data-tab="${t.id}">${Icon(t.icon, 'ic')}<span>${t.name}</span></div>`).join('');
    $('#m_tabbar').querySelectorAll('.m-tab').forEach(el =>
      el.addEventListener('click', () => { state.tab = el.dataset.tab; state.detail = null; render(); }));
  }

  const V = {};

  /* ---------- 车辆检查 ---------- */
  V.check = {
    top() {
      return state.detail
        ? top(state.detail.plate, `<span class="act" onclick="App.back()">${Icon('arrowLeft')} 返回</span>`)
        : top('车辆检查', `<span class="act" onclick="App.scan()">${Icon('scan')} 扫码</span>`);
    },
    body() {
      if (state.detail) return detailBody(state.detail);
      const items = M.mobile.vehicles.map((v, i) => `
        <div class="veh" data-i="${i}">
          <div class="veh__pic">${Icon('truck')}</div>
          <div class="veh__main">
            <div class="veh__plate">${v.plate}</div>
            <div class="veh__info">${v.driver} · ${v.goods} · ${v.weight}</div>
            <div class="veh__info">
              ${v.appt === '已预约' ? UI.badge('已预约', 'success') : UI.badge('未预约', 'warning')}
              ${v.imgs ? UI.badge('已取证 ' + v.imgs, 'info') : UI.badge('待取证', 'default')}</div>
          </div>
          <div class="veh__go">${Icon('arrowRight')}</div>
        </div>`).join('');
      return `<div class="m-sub" style="margin:2px 2px 10px">待检车辆 ${M.mobile.vehicles.length} 辆 · 3号车道</div>` + items;
    },
    mount() {
      if (state.detail) return;
      view.querySelectorAll('.veh').forEach(el => el.addEventListener('click', () => {
        state.detail = M.mobile.vehicles[+el.dataset.i]; state.concl = null; render();
      }));
    },
  };

  function detailBody(v) {
    const aiRisk = aiRiskScore(v.plate, v.goods, v.weight);
    const aiSuggest = aiRisk >= 50 ? '待复核' : '合格';
    return `
      <div class="m-steps">
        <div class="s done"><div class="d">1</div>信息核对</div>
        <div class="s done"><div class="d">2</div>拍照取证</div>
        <div class="s on"><div class="d">3</div>AI辅助</div>
        <div class="s"><div class="d">4</div>结论提交</div>
      </div>
      <div class="m-card">
        <div class="m-card__h">${Icon('truck', 'ic')}<span class="m-card__t">车辆信息</span></div>
        <div class="detail-row"><span class="k">司机</span><span class="v">${v.driver}</span></div>
        <div class="detail-row"><span class="k">货物</span><span class="v">${v.goods}</span></div>
        <div class="detail-row"><span class="k">申报重量</span><span class="v">${v.weight}</span></div>
        <div class="detail-row"><span class="k">预约</span><span class="v">${v.appt}</span></div>
      </div>
      <div class="ai-tip">${Icon('brain')}<div><b>AI 辅助预填：</b>识别货物「${v.goods}」与申报一致；风险分 ${aiRisk}，建议判定「${aiSuggest}」。现场请核对实物与证件。</div></div>
      <div class="m-card mt-16">
        <div class="m-card__h">${Icon('camera', 'ic')}<span class="m-card__t">取证照片</span>
          <span class="m-sub" style="margin-left:auto" id="ph_count">${v.imgs} 张</span></div>
        <div class="photo-grid" id="ph_grid">
          ${Array.from({ length: Math.max(v.imgs, 1) }).map(() => `<div class="ph">${Icon('image')}</div>`).join('')}
          <div class="ph add" onclick="App.addPhoto()">${Icon('plus')} 拍摄</div>
        </div>
      </div>
      <div class="m-card mt-16">
        <div class="m-card__h">${Icon('check', 'ic')}<span class="m-card__t">查验结论</span></div>
        <div class="concl" id="concl">
          <div class="opt ok ${state.concl === 1 ? 'is-on' : ''}" data-v="1" onclick="App.pickConcl(event)">合格</div>
          <div class="opt pend ${state.concl === 2 ? 'is-on' : ''}" data-v="2" onclick="App.pickConcl(event)">待定</div>
          <div class="opt ng ${state.concl === 0 ? 'is-on' : ''}" data-v="0" onclick="App.pickConcl(event)">不合格</div>
        </div>
        <button class="m-btn mt-16" onclick="App.submitCheck('${v.plate}')">提交查验结论</button>
      </div>`;
  }

  /* ---------- 当班记录 ---------- */
  V.shift = {
    top() { return top('当班记录', `<span class="act">${Icon('refresh')}</span>`); },
    body() {
      const s = M.mobile.shift;
      const hourly = [3, 5, 4, 6, 7, 5, 4, 3, 2, 1];
      return `
      <div class="m-card">
        <div class="m-card__h">${Icon('clock', 'ic')}<span class="m-card__t">${s.date} · ${s.lane}</span></div>
        <div class="m-stat-row">
          <div class="m-stat"><div class="v">${s.stats.checked}</div><div class="l">查验数</div></div>
          <div class="m-stat"><div class="v" style="color:var(--c-success)">${s.stats.qualified}</div><div class="l">合格</div></div>
          <div class="m-stat"><div class="v" style="color:var(--c-warning)">${s.stats.pending}</div><div class="l">待定</div></div>
          <div class="m-stat"><div class="v" style="color:var(--c-danger)">${s.stats.unqualified}</div><div class="l">不合格</div></div>
        </div>
        <div class="m-stat-row mt-16">
          <div class="m-stat"><div class="v">${s.stats.photos}</div><div class="l">取证照片</div></div>
          <div class="m-stat"><div class="v">${s.stats.hours}</div><div class="l">在岗(h)</div></div>
        </div>
      </div>
      <div class="m-card mt-16">
        <div class="m-card__h">${Icon('chart', 'ic')}<span class="m-card__t">分时查验量</span></div>
        <div class="hist" style="height:120px">${hourly.map(h => `<div class="bar" style="height:${h / 7 * 100}%;background:linear-gradient(180deg,#36ad6a,#18a058)"></div>`).join('')}</div>
      </div>
      <div class="m-sub" style="margin:4px 2px 8px">今日明细</div>
      ${s.list.map(r => `<div class="veh" style="cursor:default">
        <div class="veh__pic" style="background:${r.result === '合格' ? '#e3f6ea' : r.result === '待定' ? '#fdf0d5' : '#fce8ea'}">${UI.risk(r.risk)}</div>
        <div class="veh__main"><div class="veh__plate">${r.plate}</div>
          <div class="veh__info">${r.time} · ${r.result}</div></div>
        <div class="veh__go">${Icon('arrowRight')}</div></div>`).join('')}`;
    },
    mount() {},
  };

  /* ---------- 交班 ---------- */
  V.handover = {
    top() { return top('交班', `<span class="act">${Icon('doc')}</span>`); },
    body() {
      const h = M.mobile.handover;
      return `
      <div class="m-card">
        <div class="m-card__h">${Icon('handshake', 'ic')}<span class="m-card__t">交班概览</span></div>
        <div class="detail-row"><span class="k">交班班次</span><span class="v">${h.shiftNo}</span></div>
        <div class="detail-row"><span class="k">本班查验</span><span class="v">${h.summary.checked} 辆</span></div>
        <div class="detail-row"><span class="k">涉及金额</span><span class="v">${UI.money(h.summary.amount)}</span></div>
        <div class="detail-row"><span class="k">对账差异</span><span class="v">${h.summary.diff === 0 ? UI.badge('无差异', 'success') : UI.badge(h.summary.diff, 'danger')}</span></div>
        <div class="detail-row"><span class="k">取证照片</span><span class="v">${h.summary.photos} 张</span></div>
      </div>
      <div class="m-card mt-16">
        <div class="m-card__h">${Icon('alert', 'ic')}<span class="m-card__t">需交接事项（${h.items.length}）</span></div>
        ${h.items.map(it => `<div class="hand-item"><div class="t">${it.plate} · ${it.issue}</div><div class="d">${it.need}</div></div>`).join('')}
      </div>
      <div class="m-sub" style="margin:8px 2px">接班人：<b>${h.nextOfficer}</b></div>
      <button class="m-btn mt-8" onclick="App.doHandover()">确认交班并推送至 ${h.nextOfficer}</button>`;
    },
    mount() {},
  };

  /* ---------- 个人中心 ---------- */
  V.profile = {
    top() { return top('我的'); },
    body() {
      const p = M.mobile.profile;
      const menu = [['个人工作量', 'chart'], ['培训认证', 'star'], ['消息通知', 'bell'], ['操作手册', 'doc'], ['系统设置', 'settings'], ['退出登录', 'logout']];
      return `
      <div class="m-card" style="text-align:center">
        <div class="m-avatar" style="margin:0 auto">${p.name[0]}</div>
        <div style="font-size:18px;font-weight:700;margin-top:8px">${p.name}</div>
        <div class="m-sub">${p.role} · ${p.station}</div>
        <div class="m-sub" style="margin-top:4px">工号 ${p.id}</div>
      </div>
      <div class="m-card mt-16">
        <div class="m-card__h">${Icon('scale', 'ic')}<span class="m-card__t">本月绩效</span></div>
        <div class="m-stat-row">
          <div class="m-stat"><div class="v">${p.monthChecks}</div><div class="l">查验量</div></div>
          <div class="m-stat"><div class="v" style="color:var(--c-success)">${p.accuracy}%</div><div class="l">准确率</div></div>
          <div class="m-stat"><div class="v" style="color:var(--c-primary)">No.${p.rank}</div><div class="l">站点排名</div></div>
        </div>
      </div>
      <div class="m-menu mt-16">
        ${menu.map(([t, ic]) => `<div class="mi">${Icon(ic, 'ic')}<span>${t}</span>${Icon('arrowRight', 'arrow')}</div>`).join('')}
      </div>`;
    },
    mount() {},
  };

  function render() {
    renderTabbar();
    const v = V[state.tab];
    topbar.innerHTML = v.top();
    view.innerHTML = v.body();
    if (v.mount) v.mount();
  }

  $('#m_sb-right').innerHTML = '5G ' + Icon('signal') + ' ' + Icon('battery');
  render();
})();
