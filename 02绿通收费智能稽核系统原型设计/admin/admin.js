/* ============================================================
   管理端 (PC) —— 绿通智能稽查
   菜单：总览仪表盘 / 预约记录管理 / 查验记录管理 / 车辆画像(车辆分析·货物分析·收费站分析)
   说明：已删除「智能算法结果」菜单项，删除「智能分析」「运营监控」分类；
         「统计分析」已重构为「车辆画像」并下设三个分析子菜单（筛选框+筛选表+可视化图表+导出报表）。
   ============================================================ */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const view = $('#view');

  /* ---------------- 导航 ---------------- */
  // 已删除「智能分析」「运营监控」分类与「智能算法结果」菜单项；
  // 「统计分析」重构为「车辆画像」，下设 车辆分析 / 货物分析 / 收费站分析 三个子菜单。
  const NAV = [
    { id: 'dashboard', name: '总览仪表盘', icon: 'dashboard' },
    { id: 'appointments', name: '预约记录管理', icon: 'calendar' },
    { id: 'inspections', name: '查验记录管理', icon: 'clipboard' },
    { id: 'vehicle', name: '车辆画像', icon: 'layers', children: [
      { id: 'veh-vehicle', name: '车辆分析', icon: 'car' },
      { id: 'veh-goods', name: '货物分析', icon: 'scale' },
      { id: 'veh-station', name: '收费站分析', icon: 'map' },
    ]},
  ];

  function renderSidebar(active) {
    const sb = $('#sidebar');
    let html = `<div class="sidebar__brand"><span class="logo">${Icon('leaf')}</span><span>绿通智能稽查 · 管理端</span></div><nav class="sidebar__nav">`;
    NAV.forEach(g => {
      if (g.children) {
        const open = (active === g.id) || g.children.some(c => c.id === active);
        html += `<div class="nav-item nav-parent ${open ? 'is-open' : ''}" data-view="${g.id}">
          ${Icon(g.icon, 'ic')}<span>${g.name}</span><span class="nav-caret">${Icon('arrowRight')}</span></div>`;
        html += `<div class="nav-children ${open ? 'is-open' : ''}">`;
        g.children.forEach(it => {
          html += `<div class="nav-item nav-item--child ${it.id === active ? 'is-active' : ''}" data-view="${it.id}">${Icon(it.icon, 'ic')}<span>${it.name}</span></div>`;
        });
        html += `</div>`;
      } else {
        html += `<div class="nav-item ${g.id === active ? 'is-active' : ''}" data-view="${g.id}">${Icon(g.icon, 'ic')}<span>${g.name}</span></div>`;
      }
    });
    html += `</nav>`;
    sb.innerHTML = html;
    sb.querySelectorAll('.nav-item').forEach(el =>
      el.addEventListener('click', () => {
        const id = el.dataset.view;
        // 点击父级菜单：展开/收起，并默认跳到首个子菜单
        if (el.classList.contains('nav-parent')) {
          const first = (NAV.find(n => n.id === id).children || [])[0];
          location.hash = '#/' + (first ? first.id : id);
        } else {
          location.hash = '#/' + id;
        }
      }));
  }

  function renderTopbar(v) {
    const crumb = v.group ? `管理端 / ${v.group} / ${v.name}` : `管理端 / ${v.name}`;
    $('#topbar').innerHTML = `
      <div>
        <div class="topbar__title">${Icon(v.icon, 'ic')}${v.name}</div>
        <div class="topbar__crumbs">${crumb}</div>
      </div>
      <div class="topbar__spacer"></div>
      <button class="btn btn--ghost btn--sm">${Icon('bell')} 预警 3</button>
      <div class="topbar__user"><span class="avatar">钱</span><span>钱锋 · 管理员</span>${Icon('arrowRight')}</div>`;
  }

  /* ---------------- 弹窗 ---------------- */
  function openModal(title, bodyHtml) {
    $('#modalBox').innerHTML = `
      <div class="modal__head"><div class="modal__title">${title}</div>
        <button class="modal__close" onclick="App.closeModal()">${Icon('close')}</button></div>
      <div class="modal__body">${bodyHtml}</div>
      <div class="modal__foot"><button class="btn" onclick="App.closeModal()">关闭</button>
        <button class="btn btn--primary">${Icon('check')} 确认处置</button></div>`;
    $('#modal').classList.add('is-open');
  }
  function closeModal() { $('#modal').classList.remove('is-open'); }
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  window.App = { closeModal };

  /* ============================================================
     VIEWS
     ============================================================ */
  const V = {};

  /* ---- 1. 总览仪表盘 ---- */
  V.dashboard = {
    icon: 'dashboard', group: '', name: '总览仪表盘',
    render() {
      const ins = M.inspections;
      const ok = ins.filter(i => i.checkResult === 1).length;
      const pend = ins.filter(i => i.checkResult === 2).length;
      const ng = ins.filter(i => i.checkResult === 0).length;
      const high = ins.filter(i => i.riskScore >= 70).length;
      const stationRank = [...M.STATIONS].map(s => ({
        s, c: ins.filter(i => i.station === s).length,
      })).sort((a, b) => b.c - a.c);
      return `
      <div class="kpi-row">
        ${kpi('今日查验量', ins.length, '单', 'dashboard', '+12.4%', 'up')}
        ${kpi('合格 / 待定 / 不合格', `${ok} / ${pend} / ${ng}`, '', 'check', '合格率 ' + (ok / ins.length * 100).toFixed(1) + '%', 'up')}
        ${kpi('AI 识别准确率', (M.algorithm.models[0].acc * 100).toFixed(1), '%', 'brain', '+0.6pt', 'up')}
        ${kpi('高风险预警', high, '辆', 'alert', '需重点关注', 'down')}
      </div>
      <div class="row">
        <div class="col-8"><div class="card">
          <div class="card__head"><div class="card__title">近 15 日查验量趋势</div>
            <div class="card__extra"><span class="pill">${Icon('wave')} 实时</span></div></div>
          <div class="chart" id="c_trend"></div>
        </div></div>
        <div class="col-4"><div class="card">
          <div class="card__head"><div class="card__title">查验结论构成</div></div>
          <div class="chart" id="c_donut"></div>
          <div class="legend">
            <span><i style="background:#18a058"></i>合格 ${ok}</span>
            <span><i style="background:#f0a020"></i>待定 ${pend}</span>
            <span><i style="background:#e34d59"></i>不合格 ${ng}</span>
          </div>
        </div></div>
      </div>
      <div class="row mt-16">
        <div class="col-6"><div class="card">
          <div class="card__head"><div class="card__title">各收费站查验量排名</div></div>
          <div class="chart" id="c_station"></div>
        </div></div>
        <div class="col-6"><div class="card">
          <div class="card__head"><div class="card__title">最新查验记录</div>
            <div class="card__extra"><span class="btn btn--ghost btn--sm" onclick="location.hash='#/inspections'">查看全部 ${Icon('arrowRight')}</span></div></div>
          <div class="table-wrap">${recentTable(ins.slice(0, 7))}</div>
        </div></div>
      </div>`;
    },
    mount() {
      const ins = M.inspections;
      const ok = ins.filter(i => i.checkResult === 1).length, pend = ins.filter(i => i.checkResult === 2).length, ng = ins.filter(i => i.checkResult === 0).length;
      ECh.line('c_trend', M.algorithm.trend, M.algorithm.trend.map((_, i) => 'D' + (i + 1)), { color: ECh.C.primary });
      ECh.pie('c_donut', [
        { label: '合格', value: ok, color: ECh.C.primary },
        { label: '待定', value: pend, color: ECh.C.warning },
        { label: '不合格', value: ng, color: ECh.C.danger }], { centerText: ins.length });
      const rank = [...M.STATIONS].map(s => ({ s, c: ins.filter(i => i.station === s).length })).sort((a, b) => b.c - a.c);
      ECh.hbar('c_station', rank.map(r => r.s.split('·')[1] || r.s), rank.map(r => r.c), { color: ECh.C.primary });
    },
  };

  function recentTable(rows) {
    return `<table class="tbl"><thead><tr><th>车牌</th><th>货物</th><th>风险分</th><th>AI 结果</th><th>结论</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td>${UI.plate(r.plate)}</td><td>${r.goods}</td><td>${UI.risk(r.riskScore)}</td><td>${r.aiResult}</td><td>${UI.checkResult(r.checkResult)}</td></tr>`).join('')}
    </tbody></table>`;
  }
  function kpi(label, value, unit, icon, delta, dir) {
    return `<div class="stat"><div class="stat__label">${label}</div>
      <div class="stat__value">${value}${unit ? `<small>${unit}</small>` : ''}</div>
      <div class="stat__delta ${dir === 'up' ? 'delta-up' : 'delta-down'}">${dir === 'up' ? '▲' : '▼'} ${delta}</div>
      <span class="stat__ic">${Icon(icon)}</span></div>`;
  }

  /* ---- 2. 预约记录管理 ---- */
  const apState = { status: '', kw: '' };
  V.appointments = {
    icon: 'calendar', group: '', name: '预约记录管理',
    render() {
      return `
      <div class="toolbar">
        <div class="field"><span class="field__label">状态</span>
          <select class="select" id="f_status">
            <option value="">全部</option><option>已确认</option><option>待审核</option><option>已取消</option><option>已完成</option>
          </select></div>
        <div class="field grow"><span class="field__label">关键字（车牌 / 司机 / 单号）</span>
          <input class="input" id="f_kw" placeholder="输入后回车或点击查询" /></div>
        <button class="btn btn--primary" id="f_search">${Icon('search')} 查询</button>
        <button class="btn" id="f_reset">重置</button>
        <button class="btn btn--primary" style="margin-left:auto">${Icon('plus')} 新建预约</button>
      </div>
      <div class="card card--flush">
        <div class="table-wrap" id="ap_table"></div>
      </div>`;
    },
    mount() {
      const draw = () => {
        const kw = apState.kw.trim().toLowerCase();
        const rows = M.appointments.filter(a =>
          (!apState.status || a.status === apState.status) &&
          (!kw || (a.plate + a.driver + a.id).toLowerCase().includes(kw)));
        const stMap = { '已确认': 'success', '待审核': 'warning', '已取消': 'default', '已完成': 'info' };
        $('#ap_table').innerHTML = `<table class="tbl"><thead><tr>
          <th>预约单号</th><th>车牌</th><th>司机</th><th>货物</th><th>站点</th><th>预约时间</th><th>重量(吨)</th><th>状态</th><th></th>
        </tr></thead><tbody>
        ${rows.map(a => `<tr data-id="${a.id}">
          <td class="mono">${a.id}</td><td>${UI.plate(a.plate)}</td><td>${a.driver}</td><td>${a.goods}</td>
          <td>${a.station}</td><td>${a.apptTime}</td><td class="col-num">${a.weight}</td>
          <td>${UI.badge(a.status, stMap[a.status])}</td>
          <td><span class="btn btn--ghost btn--sm" onclick="App.apDetail('${a.id}')">详情</span></td>
        </tr>`).join('')}
        ${rows.length ? '' : '<tr><td colspan="9">' + empty() + '</td></tr>'}
        </tbody></table>`;
      };
      $('#f_status').value = apState.status;
      $('#f_status').onchange = e => { apState.status = e.target.value; draw(); };
      $('#f_kw').value = apState.kw;
      $('#f_search').onclick = () => { apState.kw = $('#f_kw').value; draw(); };
      $('#f_kw').onkeydown = e => { if (e.key === 'Enter') { apState.kw = e.target.value; draw(); } };
      $('#f_reset').onclick = () => { apState = { status: '', kw: '' }; $('#f_status').value = ''; $('#f_kw').value = ''; draw(); };
      draw();
    },
  };
  window.App.apDetail = (id) => {
    const a = M.appointments.find(x => x.id === id);
    openModal('预约详情 · ' + id, `
      <div class="detail-row"><span class="k">车牌</span><span class="v">${UI.plate(a.plate)}</span></div>
      <div class="detail-row"><span class="k">司机</span><span class="v">${a.driver}</span></div>
      <div class="detail-row"><span class="k">货物类型</span><span class="v">${a.goods}</span></div>
      <div class="detail-row"><span class="k">查验站点</span><span class="v">${a.station}</span></div>
      <div class="detail-row"><span class="k">预约时间</span><span class="v">${a.apptTime}</span></div>
      <div class="detail-row"><span class="k">申报重量</span><span class="v">${a.weight} 吨</span></div>
      <div class="detail-row"><span class="k">状态</span><span class="v">${UI.badge(a.status, 'info')}</span></div>`);
  };

  /* ---- 3. 查验记录管理 ---- */
  const insState = { result: '', kw: '' };
  V.inspections = {
    icon: 'clipboard', group: '', name: '查验记录管理',
    render() {
      return `
      <div class="toolbar">
        <div class="field"><span class="field__label">查验结论</span>
          <select class="select" id="f_r"><option value="">全部</option><option value="1">合格</option><option value="2">待定</option><option value="0">不合格</option></select></div>
        <div class="field grow"><span class="field__label">关键字（车牌 / 查验ID / 操作员）</span>
          <input class="input" id="f_kw2" placeholder="输入后查询" /></div>
        <button class="btn btn--primary" id="f_s2">${Icon('search')} 查询</button>
        <button class="btn" id="f_r2">重置</button>
        <button class="btn btn--ghost" id="f_exp">${Icon('download')} 导出</button>
      </div>
      <div class="card card--flush"><div class="table-wrap" id="ins_table"></div></div>`;
    },
    mount() {
      const draw = () => {
        const kw = insState.kw.trim().toLowerCase();
        const rows = M.inspections.filter(i =>
          (!insState.result || String(i.checkResult) === insState.result) &&
          (!kw || (i.plate + i.checkId + i.operator).toLowerCase().includes(kw)));
        $('#ins_table').innerHTML = `<table class="tbl"><thead><tr>
          <th>查验ID</th><th>车牌</th><th>司机</th><th>货物</th><th>站点</th><th>风险分</th><th>AI 结果</th><th>结论</th><th>操作员</th><th>时间</th><th></th>
        </tr></thead><tbody>
        ${rows.map(r => `<tr>
          <td class="mono">${r.checkId}</td><td>${UI.plate(r.plate)}</td><td>${r.driver}</td><td>${r.goods}</td>
          <td>${r.station}</td><td>${UI.risk(r.riskScore)}</td><td>${r.aiResult}</td><td>${UI.checkResult(r.checkResult)}</td>
          <td>${r.operator}</td><td class="sub">${r.time}</td>
          <td><span class="btn btn--ghost btn--sm" onclick="App.insDetail('${r.checkId}')">详情</span></td>
        </tr>`).join('')}
        ${rows.length ? '' : '<tr><td colspan="11">' + empty() + '</td></tr>'}
        </tbody></table>`;
      };
      $('#f_r').value = insState.result;
      $('#f_r').onchange = e => { insState.result = e.target.value; draw(); };
      $('#f_kw2').value = insState.kw;
      $('#f_s2').onclick = () => { insState.kw = $('#f_kw2').value; draw(); };
      $('#f_kw2').onkeydown = e => { if (e.key === 'Enter') { insState.kw = e.target.value; draw(); } };
      $('#f_r2').onclick = () => { insState = { result: '', kw: '' }; $('#f_r').value = ''; $('#f_kw2').value = ''; draw(); };
      $('#f_exp').onclick = () => alert('原型演示：已触发导出（后端接口见设计文档 8.2 管理端API）');
      draw();
    },
  };
  window.App.insDetail = (id) => {
    const r = M.inspections.find(x => x.checkId === id);
    openModal('查验记录详情 · ' + id, `
      <div class="detail-row"><span class="k">车牌</span><span class="v">${UI.plate(r.plate)}</span></div>
      <div class="detail-row"><span class="k">司机</span><span class="v">${r.driver}</span></div>
      <div class="detail-row"><span class="k">货物类型</span><span class="v">${r.goods}</span></div>
      <div class="detail-row"><span class="k">查验站点</span><span class="v">${r.station}</span></div>
      <div class="detail-row"><span class="k">风险评分</span><span class="v">${UI.risk(r.riskScore)}（risk_score 0-1 概率映射）</span></div>
      <div class="detail-row"><span class="k">AI 辅助结果</span><span class="v">${r.aiResult}</span></div>
      <div class="detail-row"><span class="k">查验结论</span><span class="v">${UI.checkResult(r.checkResult)}（check_result TINYINT 0/1/2）</span></div>
      <div class="detail-row"><span class="k">操作员</span><span class="v">${r.operator}</span></div>
      <div class="detail-row"><span class="k">取证照片</span><span class="v"><div class="evidence">
        <div class="ph">车头</div><div class="ph">货厢</div><div class="ph">证件</div><div class="ph">称重</div></div></span></div>`);
  };

  /* ============================================================
     车辆画像（原「统计分析」重构）
     下设：车辆分析 / 货物分析 / 收费站分析
     每个子页面 = 筛选框 + 筛选表 + 可视化图表 + 导出报表
     ============================================================ */

  /* ---- 通用助手 ---- */
  function riskLevel(score) { return score >= 70 ? '高' : score >= 40 ? '中' : '低'; }
  function riskBadge(score) {
    const t = score >= 70 ? 'danger' : score >= 40 ? 'warning' : 'success';
    return UI.badge(riskLevel(score), t);
  }
  // 按字段聚合查验记录（plate / goods / station）
  function aggBy(field) {
    const map = new Map();
    M.inspections.forEach(r => {
      const k = r[field];
      if (!map.has(k)) map.set(k, { key: k, count: 0, fail: 0, pend: 0, pass: 0, riskSum: 0, maxRisk: 0, last: r.time });
      const o = map.get(k);
      o.count++; o.riskSum += r.riskScore; o.maxRisk = Math.max(o.maxRisk, r.riskScore);
      if (r.checkResult === 0) o.fail++; else if (r.checkResult === 2) o.pend++; else o.pass++;
      if (r.time > o.last) o.last = r.time;
    });
    return [...map.values()].map(o => ({
      key: o.key, count: o.count, fail: o.fail, pend: o.pend, pass: o.pass,
      avgRisk: Math.round(o.riskSum / o.count), maxRisk: o.maxRisk, last: o.last,
      failRate: (o.fail / o.count * 100).toFixed(1),
    }));
  }
  // CSV 导出（前端原生，离线可用）
  function exportCSV(filename, headers, rows) {
    const esc = v => '"' + String(v).replace(/"/g, '""') + '"';
    const csv = [headers.map(esc).join(',')].concat(rows.map(r => r.map(esc).join(','))).join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename; a.click();
    URL.revokeObjectURL(a.href);
  }

  /* ---- 4-1. 车辆分析 ---- */
  V['veh-vehicle'] = {
    icon: 'car', group: '车辆画像', name: '车辆分析',
    _rows: [],
    render() {
      return `
      <div class="toolbar">
        <div class="field grow"><span class="field__label">车牌关键字</span>
          <input class="input" id="f_plate" placeholder="输入车牌后回车或点击查询" /></div>
        <div class="field"><span class="field__label">风险等级</span>
          <select class="select" id="f_rk"><option value="">全部</option><option>高</option><option>中</option><option>低</option></select></div>
        <div class="field"><span class="field__label">查验结论</span>
          <select class="select" id="f_cr"><option value="">全部</option><option value="1">合格</option><option value="2">待定</option><option value="0">不合格</option></select></div>
        <button class="btn btn--primary" id="f_q">${Icon('search')} 查询</button>
        <button class="btn" id="f_rst">重置</button>
        <button class="btn btn--primary" style="margin-left:auto" id="f_exp">${Icon('download')} 导出报表</button>
      </div>
      <div class="row">
        <div class="col-7"><div class="card">
          <div class="card__head"><div class="card__title">车辆筛选结果（按车牌聚合）</div>
            <div class="card__extra"><span class="pill">${Icon('car')} 共 <b id="cnt">0</b> 辆</span></div></div>
          <div class="table-wrap" id="vv_tbl"></div>
        </div></div>
        <div class="col-5"><div class="card">
          <div class="card__head"><div class="card__title">平均风险分 Top（降序）</div></div>
          <div class="chart" id="vv_chart" data-h="320"></div>
        </div></div>
      </div>`;
    },
    mount() {
      const draw = () => {
        const kw = ($('#f_plate').value || '').trim().toLowerCase();
        const rk = $('#f_rk').value;
        const cr = $('#f_cr').value;
        let rows = aggBy('plate');
        if (kw) rows = rows.filter(r => r.key.toLowerCase().includes(kw));
        if (rk) rows = rows.filter(r => riskLevel(r.avgRisk) === rk);
        if (cr) rows = rows.filter(r => M.inspections.some(x => x.plate === r.key && String(x.checkResult) === cr));
        rows.sort((a, b) => b.avgRisk - a.avgRisk);
        this._rows = rows;
        $('#cnt').textContent = rows.length;
        $('#vv_tbl').innerHTML = `<table class="tbl"><thead><tr>
          <th>车牌</th><th>查验次数</th><th>不合格</th><th>合格/待定</th><th>平均风险分</th><th>风险等级</th><th>最近查验</th>
        </tr></thead><tbody>
        ${rows.map(r => `<tr>
          <td>${UI.plate(r.key)}</td><td class="col-num">${r.count}</td><td class="col-num">${r.fail}</td>
          <td class="col-num">${r.pass} / ${r.pend}</td><td>${UI.risk(r.avgRisk)}</td><td>${riskBadge(r.avgRisk)}</td><td class="sub">${r.last}</td>
        </tr>`).join('')}
        ${rows.length ? '' : '<tr><td colspan="7">' + empty() + '</td></tr>'}
        </tbody></table>`;
        const top = rows.slice(0, 10);
        ECh.bar('vv_chart', top.map(r => r.key.split('·')[1] || r.key), top.map(r => r.avgRisk), { color: ECh.C.danger });
      };
      $('#f_q').onclick = draw;
      $('#f_plate').onkeydown = e => { if (e.key === 'Enter') draw(); };
      $('#f_rk').onchange = draw;
      $('#f_cr').onchange = draw;
      $('#f_rst').onclick = () => { $('#f_plate').value = ''; $('#f_rk').value = ''; $('#f_cr').value = ''; draw(); };
      $('#f_exp').onclick = () => exportCSV('车辆分析报表.csv',
        ['车牌', '查验次数', '不合格', '待定', '合格率%', '平均风险分', '风险等级', '最近查验'],
        this._rows.map(r => [r.key, r.count, r.fail, r.pend, (100 - (+r.failRate)).toFixed(1), r.avgRisk, riskLevel(r.avgRisk), r.last]));
      draw();
    },
  };

  /* ---- 4-2. 货物分析 ---- */
  V['veh-goods'] = {
    icon: 'scale', group: '车辆画像', name: '货物分析',
    _rows: [],
    render() {
      const opts = M.GOODS.map(g => `<option>${g}</option>`).join('');
      return `
      <div class="toolbar">
        <div class="field"><span class="field__label">货物类别</span>
          <select class="select" id="f_gd"><option value="">全部</option>${opts}</select></div>
        <div class="field"><span class="field__label">风险等级</span>
          <select class="select" id="f_rk"><option value="">全部</option><option>高</option><option>中</option><option>低</option></select></div>
        <button class="btn btn--primary" id="f_q">${Icon('search')} 查询</button>
        <button class="btn" id="f_rst">重置</button>
        <button class="btn btn--primary" style="margin-left:auto" id="f_exp">${Icon('download')} 导出报表</button>
      </div>
      <div class="row">
        <div class="col-7"><div class="card">
          <div class="card__head"><div class="card__title">货物筛选结果（按货物聚合）</div>
            <div class="card__extra"><span class="pill">${Icon('scale')} 共 <b id="cnt">0</b> 类</span></div></div>
          <div class="table-wrap" id="vg_tbl"></div>
        </div></div>
        <div class="col-5"><div class="card">
          <div class="card__head"><div class="card__title">各货物查验量分布</div></div>
          <div class="chart" id="vg_chart" data-h="320"></div>
        </div></div>
      </div>`;
    },
    mount() {
      const draw = () => {
        const gd = $('#f_gd').value;
        const rk = $('#f_rk').value;
        let rows = aggBy('goods').map(g => {
          const subset = M.inspections.filter(x => x.goods === g.key);
          const vehicles = new Set(subset.map(x => x.plate)).size;
          return Object.assign({}, g, { vehicles });
        });
        if (gd) rows = rows.filter(r => r.key === gd);
        if (rk) rows = rows.filter(r => riskLevel(r.avgRisk) === rk);
        rows.sort((a, b) => b.count - a.count);
        this._rows = rows;
        $('#cnt').textContent = rows.length;
        $('#vg_tbl').innerHTML = `<table class="tbl"><thead><tr>
          <th>货物类别</th><th>查验次数</th><th>不合格数</th><th>不合格率</th><th>平均风险分</th><th>涉及车辆</th><th>风险等级</th>
        </tr></thead><tbody>
        ${rows.map(r => `<tr>
          <td>${r.key}</td><td class="col-num">${r.count}</td><td class="col-num">${r.fail}</td>
          <td class="col-num">${r.failRate}%</td><td>${UI.risk(r.avgRisk)}</td><td class="col-num">${r.vehicles}</td><td>${riskBadge(r.avgRisk)}</td>
        </tr>`).join('')}
        ${rows.length ? '' : '<tr><td colspan="7">' + empty() + '</td></tr>'}
        </tbody></table>`;
        const data = rows.map((r, i) => ({ label: r.key, value: r.count, color: ECh.colors[i % ECh.colors.length] }));
        ECh.pie('vg_chart', data, { legend: true, donut: false });
      };
      $('#f_q').onclick = draw;
      $('#f_gd').onchange = draw;
      $('#f_rk').onchange = draw;
      $('#f_rst').onclick = () => { $('#f_gd').value = ''; $('#f_rk').value = ''; draw(); };
      $('#f_exp').onclick = () => exportCSV('货物分析报表.csv',
        ['货物类别', '查验次数', '不合格数', '不合格率%', '平均风险分', '涉及车辆数', '风险等级'],
        this._rows.map(r => [r.key, r.count, r.fail, r.failRate, r.avgRisk, r.vehicles, riskLevel(r.avgRisk)]));
      draw();
    },
  };

  /* ---- 4-3. 收费站分析 ---- */
  V['veh-station'] = {
    icon: 'map', group: '车辆画像', name: '收费站分析',
    _rows: [],
    render() {
      const opts = M.STATIONS.map(s => `<option>${s}</option>`).join('');
      return `
      <div class="toolbar">
        <div class="field"><span class="field__label">收费站</span>
          <select class="select" id="f_st"><option value="">全部</option>${opts}</select></div>
        <div class="field"><span class="field__label">查验结论</span>
          <select class="select" id="f_cr"><option value="">全部</option><option value="1">合格</option><option value="2">待定</option><option value="0">不合格</option></select></div>
        <button class="btn btn--primary" id="f_q">${Icon('search')} 查询</button>
        <button class="btn" id="f_rst">重置</button>
        <button class="btn btn--primary" style="margin-left:auto" id="f_exp">${Icon('download')} 导出报表</button>
      </div>
      <div class="row">
        <div class="col-7"><div class="card">
          <div class="card__head"><div class="card__title">收费站筛选结果</div>
            <div class="card__extra"><span class="pill">${Icon('map')} 共 <b id="cnt">0</b> 站</span></div></div>
          <div class="table-wrap" id="vs_tbl"></div>
        </div></div>
        <div class="col-5"><div class="card">
          <div class="card__head"><div class="card__title">各收费站查验量</div></div>
          <div class="chart" id="vs_chart" data-h="320"></div>
        </div></div>
      </div>`;
    },
    mount() {
      const draw = () => {
        const st = $('#f_st').value;
        const cr = $('#f_cr').value;
        let rows = aggBy('station').map(s => {
          const subset = M.inspections.filter(x => x.station === s.key);
          const high = subset.filter(x => x.riskScore >= 70).length;
          return Object.assign({}, s, { high });
        });
        if (st) rows = rows.filter(r => r.key === st);
        if (cr) rows = rows.filter(r => M.inspections.some(x => x.station === r.key && String(x.checkResult) === cr));
        rows.sort((a, b) => b.count - a.count);
        this._rows = rows;
        $('#cnt').textContent = rows.length;
        $('#vs_tbl').innerHTML = `<table class="tbl"><thead><tr>
          <th>收费站</th><th>查验量</th><th>不合格数</th><th>不合格率</th><th>平均风险分</th><th>高风险车辆</th><th>风险等级</th>
        </tr></thead><tbody>
        ${rows.map(r => `<tr>
          <td>${r.key}</td><td class="col-num">${r.count}</td><td class="col-num">${r.fail}</td>
          <td class="col-num">${r.failRate}%</td><td>${UI.risk(r.avgRisk)}</td><td class="col-num">${r.high}</td><td>${riskBadge(r.avgRisk)}</td>
        </tr>`).join('')}
        ${rows.length ? '' : '<tr><td colspan="7">' + empty() + '</td></tr>'}
        </tbody></table>`;
        ECh.hbar('vs_chart', rows.map(r => r.key.split('·')[1] || r.key), rows.map(r => r.count), { color: ECh.C.primary });
      };
      $('#f_q').onclick = draw;
      $('#f_st').onchange = draw;
      $('#f_cr').onchange = draw;
      $('#f_rst').onclick = () => { $('#f_st').value = ''; $('#f_cr').value = ''; draw(); };
      $('#f_exp').onclick = () => exportCSV('收费站分析报表.csv',
        ['收费站', '查验量', '不合格数', '不合格率%', '平均风险分', '高风险车辆数', '风险等级'],
        this._rows.map(r => [r.key, r.count, r.fail, r.failRate, r.avgRisk, r.high, riskLevel(r.avgRisk)]));
      draw();
    },
  };

  function empty() { return `${Icon('search')}<div style="margin-top:8px">暂无符合条件的数据</div>`; }

  /* ---------------- 路由 ---------------- */
  function route() {
    const id = (location.hash.replace('#/', '') || 'dashboard');
    const v = V[id] || V.dashboard;
    if (typeof ECh !== 'undefined' && ECh.disposeAll) ECh.disposeAll(); // 销毁旧图表，避免离屏实例累积
    renderSidebar(id);
    renderTopbar(v);
    view.innerHTML = v.render();
    view.scrollTop = 0; // 内容区独立滚动，切换页面回到顶部
    if (v.mount) v.mount();
    if (typeof ECh !== 'undefined' && ECh.resizeAll) ECh.resizeAll();
  }
  window.addEventListener('hashchange', route);
  route();
})();
