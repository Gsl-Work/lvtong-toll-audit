/* ============================================================
   稽查管理端 (PC) —— Module 6
   稽查大屏 / 深度分析(8项) / 系统管理(权限/日志)
   ============================================================ */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const view = $('#view');

  const NAV = [
    { group: '监控指挥', items: [
      { id: 'overview', name: '稽查大屏', icon: 'dashboard' },
    ]},
    { group: '深度分析', items: [
      { id: 'produce', name: '货物主产区可靠性分析', icon: 'map' },
      { id: 'cycle', name: '货物运输周期可靠性', icon: 'clock' },
      { id: 'dual', name: '装载超限判定', icon: 'truck' },
      { id: 'inspector', name: '查验人与绿通车关联度', icon: 'user' },
      { id: 'abnormal', name: '异常通行画像', icon: 'signal' },
      { id: 'risk', name: '综合风险评价', icon: 'gauge' },
      { id: 'beidou', name: 'GPS路径还原', icon: 'route' },
      { id: 'fake', name: '假冒绿通', icon: 'alert' },
    ]},
    { group: '系统管理', items: [
      { id: 'permission', name: '权限管理', icon: 'shield' },
      { id: 'oplog', name: '操作日志', icon: 'doc' },
    ]},
  ];

  function renderSidebar(active) {
    let html = `<div class="sidebar__brand"><span class="logo">${Icon('shield')}</span><span>绿通智能稽查 · 稽查端</span></div><nav class="sidebar__nav">`;
    NAV.forEach(g => {
      html += `<div class="nav-group__title">${g.group}</div>`;
      g.items.forEach(it => html += `<div class="nav-item ${it.id === active ? 'is-active' : ''}" data-view="${it.id}">${Icon(it.icon, 'ic')}<span>${it.name}</span></div>`);
    });
    html += `</nav>`;
    $('#sidebar').innerHTML = html;
    $('#sidebar').querySelectorAll('.nav-item').forEach(el => el.addEventListener('click', () => location.hash = '#/' + el.dataset.view));
  }
  function renderTopbar(v) {
    $('#topbar').innerHTML = `
      <div><div class="topbar__title">${Icon(v.icon, 'ic')}${v.name}</div>
        <div class="topbar__crumbs">稽查管理端 / ${v.group} / ${v.name}</div></div>
      <div class="topbar__spacer"></div>
      <span class="pill">${Icon('bell')} 实时监测中</span>
      <div class="topbar__user"><span class="avatar">马</span><span>马俊 · 稽查主管</span>${Icon('arrowRight')}</div>`;
  }

  function openModal(title, bodyHtml) {
    $('#modalBox').innerHTML = `
      <div class="modal__head"><div class="modal__title">${title}</div>
        <button class="modal__close" onclick="App.closeModal()">${Icon('close')}</button></div>
      <div class="modal__body">${bodyHtml}</div>
      <div class="modal__foot"><button class="btn" onclick="App.closeModal()">关闭</button>
        <button class="btn btn--primary">${Icon('check')} 生成稽查工单</button></div>`;
    $('#modal').classList.add('is-open');
  }
  function closeModal() { $('#modal').classList.remove('is-open'); }
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  window.App = { closeModal };

  function kpi(label, value, unit, icon, delta, dir) {
    return `<div class="stat"><div class="stat__label">${label}</div>
      <div class="stat__value">${value}${unit ? `<small>${unit}</small>` : ''}</div>
      <div class="stat__delta ${dir === 'up' ? 'delta-up' : 'delta-down'}">${dir === 'up' ? '▲' : '▼'} ${delta}</div>
      <span class="stat__ic">${Icon(icon)}</span></div>`;
  }

  const V = {};

  /* ---- 1. 稽查大屏（含筛选） ---- */
  const screenState = { province: '', plate: '', station: '', start: '', end: '' };
  function screenFiltered() {
    return M.bigScreen.filter(r => {
      if (screenState.province && r.province !== screenState.province) return false;
      if (screenState.plate && !r.plate.includes(screenState.plate.trim())) return false;
      if (screenState.station && r.station !== screenState.station) return false;
      if (screenState.start && r.time.slice(0, 10) < screenState.start) return false;
      if (screenState.end && r.time.slice(0, 10) > screenState.end) return false;
      return true;
    });
  }
  V.overview = {
    icon: 'dashboard', group: '监控指挥', name: '稽查大屏',
    render() {
      const provOpts = ['<option value="">全部省份</option>'].concat(M.PROVINCES.map(p => `<option>${p}</option>`)).join('');
      const stOpts = ['<option value="">全部收费站</option>'].concat(M.STATIONS.map(s => `<option>${s}</option>`)).join('');
      return `
      <div class="screen-bar">
        <div class="screen-bar__title">${Icon('filter')} 稽查大屏筛选</div>
        <div class="toolbar screen-bar__filters">
          <div class="field"><span class="field__label">省份</span><select class="select" id="sc_prov">${provOpts}</select></div>
          <div class="field grow"><span class="field__label">车牌号</span><input class="input" id="sc_plate" placeholder="支持模糊，如 京A" /></div>
          <div class="field grow"><span class="field__label">收费站</span><select class="select" id="sc_st">${stOpts}</select></div>
          <div class="field"><span class="field__label">查验起始时间</span><input type="date" class="input" id="sc_start" /></div>
          <div class="field"><span class="field__label">查验终止时间</span><input type="date" class="input" id="sc_end" /></div>
          <button class="btn btn--primary" id="sc_q">${Icon('search')} 查询</button>
          <button class="btn" id="sc_r">重置</button>
          <button class="btn btn--ghost" id="sc_exp">${Icon('download')} 导出</button>
        </div>
      </div>
      <div class="kpi-row" id="sc_kpi"></div>
      <div class="row">
        <div class="col-6"><div class="card"><div class="card__head"><div class="card__title">近 9 日查验量趋势</div></div><div class="chart" id="sc_trend" data-h="280"></div></div></div>
        <div class="col-3"><div class="card"><div class="card__head"><div class="card__title">查验结论分布</div></div><div class="chart" id="sc_result" data-h="280"></div><div class="legend" id="sc_result_leg"></div></div></div>
        <div class="col-3"><div class="card"><div class="card__head"><div class="card__title">货物种类分布</div></div><div class="chart" id="sc_goods" data-h="280"></div><div class="legend" id="sc_goods_leg"></div></div></div>
      </div>
      <div class="row mt-16">
        <div class="col-7"><div class="card"><div class="card__head"><div class="card__title">收费站查验量排名</div></div><div class="chart" id="sc_station" data-h="300"></div></div></div>
        <div class="col-5"><div class="card"><div class="card__head"><div class="card__title">风险分分布</div></div><div class="chart" id="sc_risk" data-h="300"></div></div></div>
      </div>`;
    },
    mount() {
      $('#sc_q').onclick = () => {
        screenState.province = $('#sc_prov').value;
        screenState.plate = $('#sc_plate').value;
        screenState.station = $('#sc_st').value;
        screenState.start = $('#sc_start').value;
        screenState.end = $('#sc_end').value;
        drawScreen();
      };
      $('#sc_r').onclick = () => {
        screenState.province = screenState.plate = screenState.station = screenState.start = screenState.end = '';
        $('#sc_prov').value = ''; $('#sc_plate').value = ''; $('#sc_st').value = ''; $('#sc_start').value = ''; $('#sc_end').value = '';
        drawScreen();
      };
      $('#sc_exp').onclick = exportScreen;
      drawScreen();
    },
  };
  function drawScreen() {
    const rows = screenFiltered();
    const total = rows.length;
    const ok = rows.filter(r => r.result === '合格').length;
    const suspicious = rows.filter(r => r.result !== '合格').length;
    const confirmed = rows.filter(r => r.result === '不合格').length;
    const recover = rows.reduce((s, r) => s + r.amount, 0);
    const hitRate = total ? (ok / total * 100).toFixed(1) : '0.0';
    const highRisk = new Set(rows.filter(r => r.riskScore >= 70).map(r => r.plate)).size;
    $('#sc_kpi').innerHTML =
      kpi('查验总量', total, '条', 'dashboard', '实时', 'up') +
      kpi('命中可疑', suspicious, '条', 'alert', '待复核', 'up') +
      kpi('确认逃费', confirmed, '条', 'shield', '已立案', 'up') +
      kpi('挽回金额', '¥' + recover.toLocaleString('zh-CN'), '', 'check', '累计', 'up') +
      kpi('综合合格率', hitRate, '%', 'brain', '模型判定', 'up') +
      kpi('高风险车辆', highRisk, '辆', 'star', '重点监测', 'up');

    ECh.disposeAll();
    // 趋势
    const days = Array.from(new Set(rows.map(r => r.time.slice(0, 10)))).sort();
    const trend = days.map(d => rows.filter(r => r.time.slice(0, 10) === d).length);
    ECh.line('sc_trend', trend, days, { color: ECh.C.primary });
    // 结论分布
    const rd = [
      { label: '合格', value: ok, color: ECh.C.primary },
      { label: '待定', value: rows.filter(r => r.result === '待定').length, color: ECh.C.warning },
      { label: '不合格', value: confirmed, color: ECh.C.danger },
    ];
    ECh.pie('sc_result', rd, { donut: true, legend: false });
    $('#sc_result_leg').innerHTML = rd.map(x => `<span><i style="background:${x.color}"></i>${x.label} ${x.value}</span>`).join('');
    // 货物分布
    const gmap = {}; rows.forEach(r => gmap[r.goods] = (gmap[r.goods] || 0) + 1);
    const gd = Object.keys(gmap).map(k => ({ label: k, value: gmap[k], color: ECh.C.info }));
    ECh.pie('sc_goods', gd, { donut: true, legend: false });
    $('#sc_goods_leg').innerHTML = gd.map(x => `<span><i style="background:${x.color}"></i>${x.label} ${x.value}</span>`).join('');
    // 收费站排名
    const smap = {}; rows.forEach(r => smap[r.station] = (smap[r.station] || 0) + 1);
    const sk = Object.keys(smap).map(k => ({ k, v: smap[k] })).sort((a, b) => b.v - a.v);
    ECh.hbar('sc_station', sk.map(x => x.k), sk.map(x => x.v), { color: ECh.C.primary });
    // 风险分分布
    const bins = [['<40', 0], ['40-70', 0], ['70-100', 0]];
    rows.forEach(r => { if (r.riskScore < 40) bins[0][1]++; else if (r.riskScore < 70) bins[1][1]++; else bins[2][1]++; });
    ECh.bar('sc_risk', bins.map(b => b[0]), bins.map(b => b[1]), { color: ECh.C.danger });
  }
  function exportScreen() {
    const rows = screenFiltered();
    const head = ['车牌', '省份', '收费站', '货物', '风险分', '结论', '时间', '涉案金额'];
    const lines = [head.join(',')].concat(rows.map(r => [r.plate, r.province, r.station, r.goods, r.riskScore, r.result, r.time, r.amount].join(',')));
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '稽查大屏数据导出.csv'; a.click();
  }

  /* ---- 2. 货物主产区可靠性分析 ---- */
  V.produce = {
    icon: 'map', group: '深度分析', name: '货物主产区可靠性分析',
    render() {
      const low = M.produce.filter(p => p.reliability < 80).length;
      const maxDev = M.produce.slice().sort((a, b) => a.dev - b.dev)[0];
      const avgPass = (M.produce.reduce((s, p) => s + p.passRate, 0) / M.produce.length).toFixed(1);
      const rows = M.produce.map(p => `<tr><td>${p.province}</td><td class="col-num">${p.declared}</td>
        <td class="col-num">${p.actual}</td><td class="col-num ${p.dev < 0 ? 'delta-down' : 'delta-up'}">${p.dev}%</td>
        <td class="col-num">${p.passRate}%</td><td class="col-num">${p.reliability}</td>
        <td>${UI.badge(p.reliability < 80 ? '预警' : '正常', p.reliability < 80 ? 'danger' : 'success')}</td></tr>`).join('');
      return `
      <div class="kpi-row">
        ${kpi('主产区数量', M.produce.length, '个', 'map', '覆盖全国', 'up')}
        ${kpi('平均核查通过率', avgPass, '%', 'check', '申报校验', 'up')}
        ${kpi('最大负偏差', maxDev.province, '', 'alert', maxDev.dev + '%', 'down')}
        ${kpi('低可靠性预警', low, '个', 'shield', '需溯源', 'down')}
      </div>
      <div class="row">
        <div class="col-7"><div class="card"><div class="card__head"><div class="card__title">申报产量 vs 实际核查通行量（万吨）</div></div><div class="chart" id="pr_bar" data-h="320"></div></div></div>
        <div class="col-5"><div class="card"><div class="card__head"><div class="card__title">主产区可靠性评分</div></div><div class="chart" id="pr_rel" data-h="320"></div></div></div>
      </div>
      <div class="card card--flush mt-16"><div class="table-wrap"><table class="tbl"><thead><tr>
        <th>主产区</th><th>申报产量(万吨)</th><th>实际通行量(万吨)</th><th>偏差</th><th>核查通过率</th><th>可靠性评分</th><th>风险</th>
      </tr></thead><tbody>${rows}</tbody></table></div></div>`;
    },
    mount() {
      const prov = M.produce.map(p => p.province);
      ECh.multibar('pr_bar', prov, [
        { name: '申报产量', data: M.produce.map(p => p.declared), color: ECh.C.info },
        { name: '实际核查通行量', data: M.produce.map(p => p.actual), color: ECh.C.primary },
      ], { legend: true });
      ECh.bar('pr_rel', prov, M.produce.map(p => p.reliability), { color: ECh.C.warning });
    },
  };

  /* ---- 3. 货物运输周期可靠性 ---- */
  V.cycle = {
    icon: 'clock', group: '深度分析', name: '货物运输周期可靠性',
    render() {
      const avgOn = (M.cycle.reduce((s, c) => s + c.onTime, 0) / M.cycle.length).toFixed(1);
      const maxDev = M.cycle.slice().sort((a, b) => b.dev - a.dev)[0];
      const over = M.cycle.filter(c => c.dev > 1).length;
      const rows = M.cycle.map(c => `<tr><td>${c.route}</td><td class="col-num">${c.declared}</td>
        <td class="col-num">${c.actual}</td><td class="col-num ${c.dev > 0 ? 'delta-down' : 'delta-up'}">${c.dev > 0 ? '+' : ''}${c.dev}</td>
        <td class="col-num">${c.onTime}%</td><td>${UI.badge(c.dev > 1 ? '超阈值' : '正常', c.dev > 1 ? 'danger' : 'success')}</td></tr>`).join('');
      return `
      <div class="kpi-row">
        ${kpi('监测线路', M.cycle.length, '条', 'route', '主干通道', 'up')}
        ${kpi('平均准点率', avgOn, '%', 'clock', '申报对标', 'up')}
        ${kpi('最大周期偏差', maxDev.route, '', 'alert', '+' + maxDev.dev + '天', 'down')}
        ${kpi('超阈值线路', over, '条', 'shield', '需核查', 'down')}
      </div>
      <div class="row">
        <div class="col-7"><div class="card"><div class="card__head"><div class="card__title">申报周期 vs 实际周期（天）</div></div><div class="chart" id="cy_line" data-h="320"></div></div></div>
        <div class="col-5"><div class="card"><div class="card__head"><div class="card__title">周期偏差（天）</div></div><div class="chart" id="cy_dev" data-h="320"></div></div></div>
      </div>
      <div class="card card--flush mt-16"><div class="table-wrap"><table class="tbl"><thead><tr>
        <th>运输线路</th><th>申报周期(天)</th><th>实际周期(天)</th><th>偏差</th><th>准点率</th><th>风险</th>
      </tr></thead><tbody>${rows}</tbody></table></div></div>`;
    },
    mount() {
      const routes = M.cycle.map(c => c.route);
      ECh.multiline('cy_line', routes, [
        { name: '申报周期', data: M.cycle.map(c => c.declared), color: ECh.C.info },
        { name: '实际周期', data: M.cycle.map(c => c.actual), color: ECh.C.danger },
      ], { legend: true });
      ECh.bar('cy_dev', routes, M.cycle.map(c => c.dev), { color: ECh.C.warning });
    },
  };

  /* ---- 4. 装载超限判定 ---- */
  V.dual = {
    icon: 'truck', group: '深度分析', name: '装载超限判定',
    render() {
      const overLoad = M.dualLimit.filter(d => d.limitType === '限载' && d.level !== 'success').length;
      const overTime = M.dualLimit.filter(d => d.limitType === '限时' && d.level !== 'success').length;
      const okRate = (M.dualLimit.filter(d => d.level === 'success').length / M.dualLimit.length * 100).toFixed(1);
      const overs = M.dualLimit.map(d => parseFloat(d.over));
      const rows = M.dualLimit.map(d => `<tr><td>${UI.plate(d.plate)}</td><td>${d.limitType}</td><td>${d.standard}</td>
        <td class="col-num">${d.actual}</td><td class="col-num ${d.level === 'success' ? 'delta-up' : 'delta-down'}">${d.over}</td>
        <td>${UI.badge(d.result, d.level)}</td></tr>`).join('');
      return `
      <div class="kpi-row">
        ${kpi('限载违规', overLoad, '辆', 'truck', '需复核', 'down')}
        ${kpi('限时违规', overTime, '辆', 'clock', '需复核', 'down')}
        ${kpi('合规率', okRate, '%', 'check', '稳步提升', 'up')}
      </div>
      <div class="row">
        <div class="col-7"><div class="card"><div class="card__head"><div class="card__title">偏差程度（%）</div></div><div class="chart" id="du_bar" data-h="300"></div></div></div>
        <div class="col-5"><div class="card"><div class="card__head"><div class="card__title">判定说明</div></div>
          <p class="text-2">依据《收费公路车辆通行费车型分类》与鲜活农产品运输"绿色通道"限载/限时规定，
          对申报重量、申报时长与实测值比对，偏差超阈值（限载 +5%、限时 +10%）即判定超限/超时，触发复核工单。</p></div></div>
      </div>
      <div class="card card--flush mt-16"><div class="table-wrap"><table class="tbl"><thead><tr>
        <th>车牌</th><th>限制类型</th><th>标准</th><th>实测</th><th>偏差</th><th>判定</th>
      </tr></thead><tbody>${rows}</tbody></table></div></div>`;
    },
    mount() {
      ECh.bar('du_bar', M.dualLimit.map(d => d.plate), M.dualLimit.map(d => parseFloat(d.over)), { color: ECh.C.danger });
    },
  };

  /* ---- 5. 查验人与绿通车关联度 ---- */
  V.inspector = {
    icon: 'user', group: '深度分析', name: '查验人与绿通车关联度',
    render() {
      const high = M.inspectorAssoc.filter(x => x.abnormal).length;
      const maxA = M.inspectorAssoc.slice().sort((a, b) => b.assoc - a.assoc)[0];
      const avg = (M.inspectorAssoc.reduce((s, x) => s + x.assoc, 0) / M.inspectorAssoc.length).toFixed(1);
      const rows = M.inspectorAssoc.map(x => `<tr><td>${x.inspector}</td><td class="col-num">${x.checked}</td>
        <td class="col-num">${x.relatedVehicles}</td><td class="col-num">${x.repeat}</td>
        <td class="col-num">${x.assoc}</td><td>${UI.badge(x.abnormal ? '异常关联' : '正常', x.abnormal ? 'danger' : 'success')}</td></tr>`).join('');
      return `
      <div class="kpi-row">
        ${kpi('查验人数', M.inspectorAssoc.length, '人', 'users', '当班', 'up')}
        ${kpi('高关联人员', high, '人', 'alert', '需监督', 'down')}
        ${kpi('最高关联度', maxA.inspector.split('·')[1], '', 'star', maxA.assoc + ' 分', 'down')}
        ${kpi('平均关联度', avg, '分', 'user', '基准', 'up')}
      </div>
      <div class="row">
        <div class="col-7"><div class="card"><div class="card__head"><div class="card__title">各查验人关联度评分</div></div><div class="chart" id="ins_bar" data-h="300"></div></div></div>
        <div class="col-5"><div class="card"><div class="card__head"><div class="card__title">判定说明</div></div>
          <p class="text-2">统计每名稽查员关联绿通车数量、同一车辆重复查验频次，计算关联度。
          关联度 ≥ 60 视为异常（存在"人情车/关系车"嫌疑），纳入廉政监督名单并交叉复核。</p></div></div>
      </div>
      <div class="card card--flush mt-16"><div class="table-wrap"><table class="tbl"><thead><tr>
        <th>查验人</th><th>查验量</th><th>关联绿通车</th><th>重复查验</th><th>关联度</th><th>风险</th>
      </tr></thead><tbody>${rows}</tbody></table></div></div>`;
    },
    mount() {
      ECh.bar('ins_bar', M.inspectorAssoc.map(x => x.inspector.split('·')[1]), M.inspectorAssoc.map(x => x.assoc), { color: ECh.C.purple });
    },
  };

  /* ---- 6. 异常通行画像（短期内多次上下收费站） ---- */
  V.abnormal = {
    icon: 'signal', group: '深度分析', name: '异常通行画像',
    render() {
      const maxC = M.abnormalPass.slice().sort((a, b) => b.count - a.count)[0];
      const maxSt = M.abnormalPass.slice().sort((a, b) => b.stations - a.stations)[0];
      const avgRisk = (M.abnormalPass.reduce((s, x) => s + x.risk, 0) / M.abnormalPass.length).toFixed(1);
      const rows = M.abnormalPass.map(x => `<tr><td>${UI.plate(x.plate)}</td><td class="col-num">${x.count}</td>
        <td class="col-num">${x.window}</td><td class="col-num">${x.stations}</td>
        <td class="sub">${x.first} ~ ${x.last}</td><td class="col-num">${x.risk}</td>
        <td>${UI.badge(x.risk >= 80 ? '高危' : '关注', x.risk >= 80 ? 'danger' : 'warning')}</td></tr>`).join('');
      return `
      <div class="kpi-row">
        ${kpi('短期高频车辆', M.abnormalPass.length, '辆', 'signal', '窗口内', 'up')}
        ${kpi('最高上下次数', maxC.plate.split('·')[1], '', 'alert', maxC.count + ' 次', 'down')}
        ${kpi('最多涉及站', maxSt.plate.split('·')[1], '', 'map', maxSt.stations + ' 站', 'down')}
        ${kpi('平均风险', avgRisk, '分', 'star', '重点核查', 'down')}
      </div>
      <div class="row">
        <div class="col-7"><div class="card"><div class="card__head"><div class="card__title">短期上下收费站次数 Top</div></div><div class="chart" id="ab_bar" data-h="300"></div></div></div>
        <div class="col-5"><div class="card"><div class="card__head"><div class="card__title">画像说明</div></div>
          <p class="text-2">对 3 日内同一车牌在多收费站频繁上下、且经常无有效绿通货物的车辆建立异常通行画像，
          结合 ETC 门架流水与称重数据，识别"绕站逃费/假绿通"作案手法。</p></div></div>
      </div>
      <div class="card card--flush mt-16"><div class="table-wrap"><table class="tbl"><thead><tr>
        <th>车牌</th><th>上下次数</th><th>时间窗口(天)</th><th>涉及收费站</th><th>时间区间</th><th>风险分</th><th>风险</th>
      </tr></thead><tbody>${rows}</tbody></table></div></div>`;
    },
    mount() {
      ECh.bar('ab_bar', M.abnormalPass.map(x => x.plate), M.abnormalPass.map(x => x.count), { color: ECh.C.danger });
    },
  };

  /* ---- 7. 综合风险评价（雷达） ---- */
  V.risk = {
    icon: 'gauge', group: '深度分析', name: '综合风险评价',
    render() {
      const high = M.riskEval.filter(x => x.score >= 80).length;
      const maxS = M.riskEval.slice().sort((a, b) => b.score - a.score)[0];
      const avg = (M.riskEval.reduce((s, x) => s + x.score, 0) / M.riskEval.length).toFixed(1);
      const rows = M.riskEval.map(x => `<tr><td>${UI.plate(x.plate)}</td>
        ${Object.keys(x.dims).map(d => `<td class="col-num">${x.dims[d]}</td>`).join('')}
        <td class="col-num">${x.score}</td><td>${UI.badge(x.score >= 80 ? '高危' : x.score >= 70 ? '关注' : '正常', x.score >= 80 ? 'danger' : x.score >= 70 ? 'warning' : 'success')}</td></tr>`).join('');
      const dimHead = Object.keys(M.riskEval[0].dims).map(d => `<th>${d}</th>`).join('');
      return `
      <div class="kpi-row">
        ${kpi('评价车辆', M.riskEval.length, '辆', 'car', '多维融合', 'up')}
        ${kpi('高风险车辆', high, '辆', 'alert', '综合≥80', 'down')}
        ${kpi('最高综合分', maxS.plate.split('·')[1], '', 'star', maxS.score + ' 分', 'down')}
        ${kpi('平均综合分', avg, '分', 'gauge', '模型加权', 'up')}
      </div>
      <div class="row">
        <div class="col-6"><div class="card"><div class="card__head"><div class="card__title">风险维度雷达（Top3）</div></div><div class="chart" id="rk_radar" data-h="340"></div></div></div>
        <div class="col-6"><div class="card"><div class="card__head"><div class="card__title">综合风险分排名</div></div><div class="chart" id="rk_bar" data-h="340"></div></div></div>
      </div>
      <div class="card card--flush mt-16"><div class="table-wrap"><table class="tbl"><thead><tr>
        <th>车牌</th>${dimHead}<th>综合分</th><th>风险</th>
      </tr></thead><tbody>${rows}</tbody></table></div></div>`;
    },
    mount() {
      const dims = Object.keys(M.riskEval[0].dims);
      const indicators = dims.map(d => ({ name: d, max: 100 }));
      const series = M.riskEval.slice(0, 3).map(v => ({ name: v.plate, value: dims.map(d => v.dims[d]) }));
      ECh.radar('rk_radar', indicators, series, { legend: true });
      const sorted = M.riskEval.slice().sort((a, b) => b.score - a.score);
      ECh.bar('rk_bar', sorted.map(v => v.plate), sorted.map(v => v.score), { color: ECh.C.danger });
    },
  };

  /* ---- 8. GPS路径还原 ---- */
  V.beidou = {
    icon: 'route', group: '深度分析', name: 'GPS路径还原',
    render() {
      return `
      <div class="row">
        <div class="col-8"><div class="card"><div class="card__head"><div class="card__title">车辆轨迹回放</div>
          <div class="card__extra"><span class="btn btn--ghost btn--sm" id="bd_play">${Icon('play')} 回放</span></div></div>
          <div class="map-box" id="bd_map"></div></div></div>
        <div class="col-4"><div class="card">
          <div class="card__head"><div class="card__title">里程与异常</div></div>
          <div class="stat" style="box-shadow:none"><div class="stat__label">申报里程</div><div class="stat__value">${M.beidou.mileage.declared}<small>km</small></div></div>
          <div class="stat" style="box-shadow:none;margin-top:8px"><div class="stat__label">实际里程</div><div class="stat__value">${M.beidou.mileage.actual}<small>km</small></div></div>
          <div class="stat" style="box-shadow:none;margin-top:8px"><div class="stat__label">差异</div><div class="stat__value" style="color:var(--c-danger)">${M.beidou.mileage.diff}<small>km</small></div></div>
          <div class="divider"></div>
          ${M.beidou.anomalies.map(a => `<div class="rule-row"><span class="code" style="color:var(--c-danger)">${Icon('alert')}</span>
            <div style="flex:1"><b>${a.type}</b><div class="text-2" style="font-size:12px">${a.seg} · ${a.detail}</div></div>
            ${UI.badge('风险 ' + a.risk, 'danger')}</div>`).join('')}
        </div></div>
      </div>`;
    },
    mount() {
      const tr = M.beidou.track;
      const xs = tr.map(p => p[0]), ys = tr.map(p => p[1]);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      const sx = x => 60 + (x - minX) / (maxX - minX || 1) * 680;
      const sy = y => 360 - (y - minY) / (maxY - minY || 1) * 320;
      const pts = tr.map(p => `${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(' ');
      const markers = tr.map((p, i) => `<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="${i === 0 || i === tr.length - 1 ? 7 : 4}" fill="${i === 0 ? '#18a058' : i === tr.length - 1 ? '#e34d59' : '#2080f0'}"/>`).join('');
      const anoms = M.beidou.anomalies.map((a, i) => {
        const p = tr[2 + i]; if (!p) return '';
        return `<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="11" fill="none" stroke="#e34d59" stroke-width="2"><animate attributeName="r" values="8;14;8" dur="1.6s" repeatCount="indefinite"/></circle>`;
      }).join('');
      $('#bd_map').innerHTML = `<svg viewBox="0 0 800 400">
        <line x1="0" y1="200" x2="800" y2="200" stroke="#e6e9f0"/><line x1="400" y1="0" x2="400" y2="400" stroke="#e6e9f0"/>
        <polyline points="${pts}" fill="none" stroke="#18a058" stroke-width="3" stroke-dasharray="6 5"/>
        ${markers}${anoms}
        <text x="${sx(tr[0][0])}" y="${sy(tr[0][1]) - 14}" font-size="12" fill="#11703c" text-anchor="middle">起点</text>
        <text x="${sx(tr[tr.length - 1][0])}" y="${sy(tr[tr.length - 1][1]) - 14}" font-size="12" fill="#a12630" text-anchor="middle">终点</text>
      </svg>`;
      $('#bd_play').onclick = () => alert('原型演示：轨迹回放动画（生产环境对接北斗实时推送）');
    },
  };

  /* ---- 9. 假冒绿通检测 ---- */
  V.fake = {
    icon: 'alert', group: '深度分析', name: '假冒绿通',
    render() {
      const total = M.fakeGreen.types.reduce((s, t) => s + t.count, 0);
      const top = M.fakeGreen.types.slice().sort((a, b) => b.rate - a.rate)[0];
      const amount = M.fakeGreen.cases.reduce((s, c) => s + c.amount, 0);
      const rows = M.fakeGreen.cases.map(c => `<tr><td class="mono">${c.caseId}</td><td>${UI.plate(c.plate)}</td><td>${c.type}</td>
        <td>${c.station}</td><td>${c.operator}</td><td class="sub">${c.time}</td><td class="col-num">${UI.money(c.amount)}</td></tr>`).join('');
      return `
      <div class="kpi-row">
        ${kpi('假冒案件', total, '起', 'alert', '本月', 'up')}
        ${kpi('主要类型', top.type.slice(0, 4), '', 'chart', top.rate + '%', 'down')}
        ${kpi('涉及金额', '¥' + amount.toLocaleString('zh-CN'), '', 'check', '已追缴', 'up')}
        ${kpi('检测模型', '品种/证件', '', 'brain', '多模态', 'up')}
      </div>
      <div class="row">
        <div class="col-5"><div class="card"><div class="card__head"><div class="card__title">假冒类型分布</div></div><div class="chart" id="fk_pie" data-h="300"></div><div class="legend" id="fk_leg"></div></div></div>
        <div class="col-7"><div class="card"><div class="card__head"><div class="card__title">各类型数量</div></div><div class="chart" id="fk_bar" data-h="300"></div></div></div>
      </div>
      <div class="card card--flush mt-16"><div class="table-wrap"><table class="tbl"><thead><tr>
        <th>案件号</th><th>车牌</th><th>假冒类型</th><th>收费站</th><th>处置人</th><th>时间</th><th>涉案金额</th>
      </tr></thead><tbody>${rows}</tbody></table></div></div>`;
    },
    mount() {
      const td = M.fakeGreen.types.map(t => ({ label: t.type, value: t.count, color: ECh.C.danger }));
      ECh.pie('fk_pie', td, { donut: true, legend: false });
      $('#fk_leg').innerHTML = td.map(x => `<span><i style="background:${x.color}"></i>${x.label} ${x.value}</span>`).join('');
      ECh.bar('fk_bar', M.fakeGreen.types.map(t => t.type), M.fakeGreen.types.map(t => t.count), { color: ECh.C.warning });
    },
  };

  /* ---- 10. 权限管理（RBAC） ---- */
  V.permission = {
    icon: 'shield', group: '系统管理', name: '权限管理',
    render() {
      const online = M.permissions.users.filter(u => u.status === '在线').length;
      const roleCount = M.permissions.roles.length;
      const perms = M.permissions.modules;
      const matrix = M.permissions.roles.map(r => {
        const cells = perms.map(m => `<td class="center">${r.perms.includes(m) ? '<span class="dot-ok">●</span>' : '<span class="dot-no">○</span>'}</td>`).join('');
        return `<tr><td><b>${r.role}</b><div class="sub">${r.desc}</div></td>${cells}</tr>`;
      }).join('');
      const users = M.permissions.users.map(u => `<tr><td>${u.name}</td><td>${UI.badge(u.role, 'info')}</td>
        <td>${u.station}</td><td class="sub">${u.last}</td><td>${UI.badge(u.status, u.status === '在线' ? 'success' : 'default')}</td>
        <td><span class="btn btn--ghost btn--sm">${Icon('settings')} 配置</span></td></tr>`).join('');
      const head = perms.map(p => `<th>${p}</th>`).join('');
      return `
      <div class="kpi-row">
        ${kpi('角色数', roleCount, '个', 'shield', 'RBAC', 'up')}
        ${kpi('用户数', M.permissions.users.length, '人', 'users', '分中心', 'up')}
        ${kpi('在线', online, '人', 'signal', '当前', 'up')}
        ${kpi('功能模块', perms.length, '个', 'layers', '可授权', 'up')}
      </div>
      <div class="card"><div class="card__head"><div class="card__title">角色-权限矩阵</div>
        <div class="card__extra"><span class="legend"><span><i class="dot-ok">●</i> 已授权</span><span><i class="dot-no">○</i> 未授权</span></span></div></div>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>角色</th>${head}</tr></thead><tbody>${matrix}</tbody></table></div></div>
      <div class="card card--flush mt-16"><div class="table-wrap"><table class="tbl"><thead><tr>
        <th>用户</th><th>角色</th><th>归属</th><th>最近登录</th><th>状态</th><th></th>
      </tr></thead><tbody>${users}</tbody></table></div></div>`;
    },
    mount() {},
  };

  /* ---- 11. 操作日志 ---- */
  V.oplog = {
    icon: 'doc', group: '系统管理', name: '操作日志',
    render() {
      const succ = M.oplog.filter(o => o.result === '成功').length;
      const fail = M.oplog.length - succ;
      const rows = M.oplog.map(o => `<tr><td class="sub">${o.time}</td><td>${o.user}</td><td>${o.action}</td>
        <td class="mono">${o.ip}</td><td>${UI.badge(o.result, o.result === '成功' ? 'success' : 'danger')}</td></tr>`).join('');
      return `
      <div class="kpi-row">
        ${kpi('日志记录', M.oplog.length, '条', 'doc', '近 9 日', 'up')}
        ${kpi('成功', succ, '条', 'check', '正常', 'up')}
        ${kpi('失败', fail, '条', 'alert', '待查', 'down')}
        ${kpi('审计', '全量', '', 'shield', '可追溯', 'up')}
      </div>
      <div class="card card--flush"><div class="table-wrap"><table class="tbl"><thead><tr>
        <th>时间</th><th>操作人</th><th>操作内容</th><th>IP</th><th>结果</th>
      </tr></thead><tbody>${rows}</tbody></table></div></div>`;
    },
    mount() {},
  };

  function route() {
    const id = (location.hash.replace('#/', '') || 'overview');
    const v = V[id] || V.overview;
    if (typeof ECh !== 'undefined' && ECh.disposeAll) ECh.disposeAll();
    renderSidebar(id); renderTopbar(v);
    view.innerHTML = v.render();
    if (v.mount) v.mount();
    if (typeof ECh !== 'undefined' && ECh.resizeAll) ECh.resizeAll();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
