/* ============================================================
   共享 Mock 数据 + UI 助手
   说明：纯前端原型，所有数据均为脱敏模拟数据。
   ============================================================ */
(function (global) {
  /* ---------- UI 助手 ---------- */
  const UI = {
    badge(text, type = 'default') {
      return `<span class="badge badge--${type}">${text}</span>`;
    },
    /* 查验结论: 1合格 2待定 0不合格 → 文档定义 check_result TINYINT 0/1/2 */
    checkResult(v) {
      return v === 1 ? UI.badge('合格', 'success')
        : v === 2 ? UI.badge('待定', 'warning')
        : UI.badge('不合格', 'danger');
    },
    risk(score) {
      const cls = score >= 70 ? 'high' : score >= 40 ? 'mid' : 'low';
      return `<span class="risk risk--${cls}"><span class="risk__bar"><span class="risk__fill" style="width:${score}%"></span></span>${score}</span>`;
    },
    money(n) { return '¥' + Number(n).toLocaleString('zh-CN'); },
    date(d) { return d; },
    plate(p) { return `<span class="mono">${p}</span>`; },
  };

  /* ---------- 工具：随机但稳定的生成（用种子保证刷新不变） ---------- */
  let _seed = 20260805;
  function rnd() { _seed = (_seed * 9301 + 49297) % 233280; return _seed / 233280; }
  function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
  function randInt(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }

  const PLATES = ['京A·8F2K9', '冀B·6T8L3', '鲁C·2W5N7', '豫D·9H1K2', '苏E·3R7P0', '皖F·5X9M4', '晋G·7K2Q8', '蒙H·1N6B5', '陕J·4C3T6', '川K·8L1V2', '渝L·2P9D7', '湘M·6B4W1'];
  const GOODS = ['新鲜蔬菜', '水果（苹果）', '冷冻水产', '鲜活畜禽', '鲜牛奶', '花卉苗木', '食用菌'];
  const DRIVERS = ['张建国', '李伟', '王强', '刘洋', '陈磊', '赵辉', '孙鹏', '周涛', '吴斌', '郑凯'];
  const STATIONS = ['G2 京沪高速·沧州北', 'G4 京港澳·保定', 'G15 沈海·南通', 'G30 连霍·郑州', 'G60 沪昆·株洲'];
  const ORG = ['绿通稽查中心', '华北分中心', '华东分中心', '华中分中心'];

  /* ---------- 1. 预约记录 ---------- */
  const appointments = Array.from({ length: 36 }, (_, i) => {
    const st = pick(['已确认', '待审核', '已取消', '已完成']);
    return {
      id: 'AP' + (20260800 + i),
      plate: pick(PLATES),
      driver: pick(DRIVERS),
      goods: pick(GOODS),
      station: pick(STATIONS),
      apptTime: `2026-08-0${randInt(1, 9)} ${String(randInt(0, 23)).padStart(2, '0')}:${String(randInt(0, 59)).padStart(2, '0')}`,
      weight: randInt(8, 32) + '.0',
      status: st,
    };
  });

  /* ---------- 2. 查验记录 (对应 check_record) ---------- */
  const inspections = Array.from({ length: 48 }, (_, i) => {
    const cr = pick([1, 1, 1, 2, 0]);
    return {
      checkId: 'CHK2026080' + String(randInt(1, 9)).padStart(1, '0') + String(randInt(10, 99)),
      plate: pick(PLATES),
      driver: pick(DRIVERS),
      goods: pick(GOODS),
      station: pick(STATIONS),
      riskScore: cr === 0 ? randInt(72, 96) : cr === 2 ? randInt(45, 69) : randInt(5, 38),
      aiResult: pick(['合格', '待复核', '疑似逃费']),
      checkResult: cr,
      operator: pick(['稽查员·钱锋', '稽查员·孙琳', '稽查员·马俊']),
      time: `2026-08-0${randInt(1, 9)} ${String(randInt(0, 23)).padStart(2, '0')}:${String(randInt(0, 59)).padStart(2, '0')}`,
    };
  });

  /* ---------- 3. 智能算法结果概览 ---------- */
  const algorithm = {
    models: [
      { name: '车辆图像识别', acc: 0.962, today: 1240, type: 'success' },
      { name: '偷逃费风险概率(risk_score)', acc: 0.918, today: 1186, type: 'success' },
      { name: '信用评分模型', acc: 0.904, today: 980, type: 'info' },
      { name: '卡方异常关联', acc: 0.887, today: 642, type: 'warning' },
      { name: '北斗轨迹挖掘', acc: 0.901, today: 533, type: 'info' },
    ],
    trend: [62, 58, 71, 65, 80, 76, 92, 88, 95, 90, 102, 98, 110, 105, 120],
    dist: [
      { label: '正常', value: 842, color: '#18a058' },
      { label: '待复核', value: 196, color: '#f0a020' },
      { label: '疑似逃费', value: 73, color: '#e34d59' },
    ],
  };

  /* ---------- 4. 统计分析 22 项报表清单 ---------- */
  const reportCatalog = [
    ['绿通车流量日/周/月报', '时间维度', '折线/柱状', '日/周/月', '预约与查验记录'],
    ['各收费站绿通通行量排名', '站点维度', '横向条形', '月', '查验记录'],
    ['绿通货物种类分布', '货物维度', '环形图', '月', '查验记录'],
    ['查验结论构成分析', '结果维度', '环形图', '日', 'check_record'],
    ['AI识别准确率趋势', '模型维度', '折线图', '日', '算法日志'],
    ['高风险车辆清单', '风险维度', '明细表', '实时', 'risk_score'],
    ['司机逃费次数排名', '司机维度', '横向条形', '季', '稽查案件'],
    ['疑似团伙网络概览', '关系维度', '关系图', '周', '知识图谱'],
    ['卡方异常关联Top20', '关联维度', '明细表', '周', '卡方检验'],
    ['异常行为告警统计', '事件维度', '柱状图', '日', '流处理'],
    ['双限（限载/限时）违规统计', '规则维度', '柱状图', '月', '双限判定'],
    ['北斗轨迹偏离次数', '轨迹维度', '柱状图', '月', '北斗挖掘'],
    ['信用分分布直方图', '信用维度', '直方图', '月', '信用评分'],
    ['各分中心稽查效率', '组织维度', '横向条形', '月', '稽查案件'],
    ['移动端查验时长分析', '效率维度', '折线图', '周', '移动端日志'],
    ['当班交接对账差异', '对账维度', '明细表', '日', '交班记录'],
    ['预约vs实际查验匹配率', '履约维度', '仪表盘', '日', '预约/查验'],
    ['退费/异议处理时效', '服务维度', '柱状图', '月', '工单'],
    ['车型与逃费率交叉分析', '交叉维度', '热力图', '季', '查验记录'],
    ['节假日绿通高峰预测', '预测维度', '折线图', '周', '历史流量'],
    ['新出现可疑车牌跟踪', '跟踪维度', '明细表', '实时', '风险名单'],
    ['稽查员工作量绩效', '人力维度', '横向条形', '月', '稽查案件'],
  ].map((r, i) => ({ no: i + 1, name: r[0], dim: r[1], form: r[2], period: r[3], source: r[4] }));

  /* ---------- 5. 稽查案件 ---------- */
  const auditCases = Array.from({ length: 28 }, (_, i) => {
    const st = pick(['待核查', '核查中', '已立案', '已结案', '撤诉']);
    return {
      caseId: 'JC' + (2026) + String(1000 + i),
      plate: pick(PLATES),
      type: pick(['伪绿通', '混装逃费', '超载绿通', '路线异常', '频次异常']),
      risk: randInt(40, 98),
      org: pick(ORG),
      status: st,
      amount: randInt(2, 38) * 1000,
      time: `2026-08-0${randInt(1, 9)}`,
    };
  });

  /* ---------- 6. 多维关联分析 ---------- */
  const correlation = {
    dims: ['车牌', '司机', '手机号', '银行卡', 'ETC卡', '常走路线', '货物类型', '挂靠公司'],
    matrix: [
      [1, 0.82, 0.76, 0.61, 0.58, 0.71, 0.33, 0.49],
      [0.82, 1, 0.69, 0.55, 0.52, 0.64, 0.30, 0.45],
      [0.76, 0.69, 1, 0.88, 0.51, 0.47, 0.28, 0.41],
      [0.61, 0.55, 0.88, 1, 0.49, 0.44, 0.25, 0.38],
      [0.58, 0.52, 0.51, 0.49, 1, 0.62, 0.27, 0.43],
      [0.71, 0.64, 0.47, 0.44, 0.62, 1, 0.36, 0.52],
      [0.33, 0.30, 0.28, 0.25, 0.27, 0.36, 1, 0.58],
      [0.49, 0.45, 0.41, 0.38, 0.43, 0.52, 0.58, 1],
    ],
    clusters: [
      { id: 'C1', members: ['京A·8F2K9', '李伟', '138****6621', '冀B·6T8L3'], risk: 91 },
      { id: 'C2', members: ['鲁C·2W5N7', '王强', '工行****8821', '豫D·9H1K2'], risk: 78 },
      { id: 'C3', members: ['苏E·3R7P0', '陈磊', '139****1033'], risk: 64 },
    ],
  };

  /* ---------- 7. 人车异常关联（卡方检验） ---------- */
  const chisquare = [
    { pair: '车型=厢式货车 × 货物=鲜活畜禽', chi2: 18.4, dof: 1, p: 0.00002, minO: 5, flag: '强关联' },
    { pair: '车牌归属地=外省 × 通行时段=凌晨', chi2: 12.9, dof: 1, p: 0.00033, minO: 5, flag: '强关联' },
    { pair: '司机=王强 × 路线=G2京沪', chi2: 9.2, dof: 1, p: 0.0024, minO: 5, flag: '显著' },
    { pair: '货物=水果 × 申报重量>25吨', chi2: 6.1, dof: 1, p: 0.0135, minO: 5, flag: '显著' },
    { pair: 'ETC卡复用 × 短时多站', chi2: 4.3, dof: 1, p: 0.038, minO: 5, flag: '弱显著' },
  ];

  /* ---------- 8. 异常行为检测（实时流） ---------- */
  const anomalies = [
    { id: 'AN2601', type: '频次异常', plate: '京A·8F2K9', rule: 'R-007', weight: 0.9, time: '08-05 09:12', score: 0.93 },
    { id: 'AN2602', type: '路线异常', plate: '鲁C·2W5N7', rule: 'R-012', weight: 0.7, score: 0.81 },
    { id: 'AN2603', type: '载重突变', plate: '苏E·3R7P0', rule: 'R-003', weight: 0.6, score: 0.74 },
    { id: 'AN2604', type: '夜间高频', plate: '豫D·9H1K2', rule: 'R-015', weight: 0.8, score: 0.88 },
    { id: 'AN2605', type: '双证不符', plate: '皖F·5X9M4', rule: 'R-021', weight: 0.95, score: 0.96 },
  ];

  /* ---------- 9. 双限判定 ---------- */
  const dualLimit = [
    { plate: '冀B·6T8L3', limitType: '限载', standard: '31吨', actual: '38.6吨', over: '+24.5%', result: '超限', level: 'danger' },
    { plate: '蒙H·1N6B5', limitType: '限时', standard: '2h', actual: '5.3h', over: '+165%', result: '超时', level: 'danger' },
    { plate: '晋G·7K2Q8', limitType: '限载', standard: '31吨', actual: '30.1吨', over: '-2.9%', result: '合规', level: 'success' },
    { plate: '陕J·4C3T6', limitType: '限时', standard: '2h', actual: '1.8h', over: '-10%', result: '合规', level: 'success' },
    { plate: '川K·8L1V2', limitType: '限载', standard: '31吨', actual: '33.4吨', over: '+7.7%', result: '临界', level: 'warning' },
  ];

  /* ---------- 10. 北斗轨迹 ---------- */
  const beidou = {
    track: [
      [116.40, 39.90], [116.62, 39.88], [117.05, 39.70], [117.48, 39.42],
      [118.10, 39.20], [118.78, 39.05], [119.40, 38.92], [120.20, 38.70],
    ],
    anomalies: [
      { seg: 'G2 K120–K142', type: '偏离高速', detail: '轨迹在 K131 处下高速 38 分钟', risk: 88 },
      { seg: 'G2 K200–K225', type: '异常停留', detail: '服务区停留 2.1h，超阈值', risk: 72 },
    ],
    mileage: { declared: 312, actual: 298, diff: -14 },
  };

  /* ---------- 11. 信用评分风控 ---------- */
  const credits = Array.from({ length: 18 }, (_, i) => {
    const s = randInt(280, 960);
    const lv = s >= 750 ? 'A' : s >= 550 ? 'B' : s >= 400 ? 'C' : 'D';
    return {
      plate: pick(PLATES), driver: pick(DRIVERS),
      score: s, level: lv,
      fraud: (lv === 'D' ? randInt(3, 9) : lv === 'C' ? randInt(1, 3) : randInt(0, 1)),
    };
  });

  /* ---------- 12. 团伙知识图谱（Neo4j 模型） ---------- */
  const graph = {
    nodes: [
      { id: 'v1', label: '京A·8F2K9', type: 'vehicle', community: 1 },
      { id: 'v2', label: '冀B·6T8L3', type: 'vehicle', community: 1 },
      { id: 'v3', label: '鲁C·2W5N7', type: 'vehicle', community: 2 },
      { id: 'p1', label: '李伟', type: 'person', community: 1 },
      { p2: '王强', id: 'p2', label: '王强', type: 'person', community: 2 },
      { id: 'c1', label: '138****6621', type: 'phone', community: 1 },
      { id: 'b1', label: '工行****8821', type: 'bank', community: 2 },
      { id: 'o1', label: '顺通物流', type: 'org', community: 1 },
      { id: 'o2', label: '宏达运输', type: 'org', community: 2 },
      { id: 'r1', label: 'G2京沪', type: 'route', community: 0 },
    ],
    edges: [
      ['v1', 'p1'], ['v2', 'p1'], ['v1', 'c1'], ['v2', 'c1'], ['v1', 'o1'], ['v2', 'o1'],
      ['v3', 'p2'], ['v3', 'b1'], ['v3', 'o2'], ['p1', 'r1'], ['p2', 'r1'], ['v1', 'v2'],
    ],
  };

  /* ---------- 13. 移动端（快快绿通车查验端） ---------- */
  const mobile = {
    profile: { name: '钱锋', role: '绿通稽查员', station: 'G2 京沪高速·沧州北', id: 'JCY0382', monthChecks: 326, accuracy: 98.6, rank: 3 },
    vehicles: [
      { plate: '京A·8F2K9', driver: '李伟', goods: '新鲜蔬菜', appt: '已预约', weight: '12.5吨', imgs: 3 },
      { plate: '鲁C·2W5N7', driver: '王强', goods: '水果（苹果）', appt: '未预约', weight: '21.0吨', imgs: 0 },
      { plate: '苏E·3R7P0', driver: '陈磊', goods: '鲜活畜禽', appt: '已预约', weight: '9.8吨', imgs: 5 },
    ],
    shift: {
      date: '2026-08-05', lane: '3号车道',
      stats: { checked: 42, qualified: 38, pending: 3, unqualified: 1, photos: 126, hours: 7.5 },
      list: [
        { plate: '京A·8F2K9', result: '合格', time: '08:12', risk: 18 },
        { plate: '鲁C·2W5N7', result: '待定', time: '09:40', risk: 56 },
        { plate: '苏E·3R7P0', result: '合格', time: '10:05', risk: 22 },
        { plate: '豫D·9H1K2', result: '不合格', time: '11:23', risk: 88 },
      ],
    },
    handover: {
      shiftNo: 'B-20260805', nextOfficer: '孙琳',
      summary: { checked: 42, amount: 128600, diff: 0, photos: 126 },
      items: [
        { plate: '豫D·9H1K2', issue: '不合格·疑似伪绿通', need: '需孙琳复核并上报' },
        { plate: '鲁C·2W5N7', issue: '待定·AI未确认', need: '补充货物照片后复核' },
      ],
    },
  };

  /* ---------- 14. 稽查大屏（支持省份/车牌/收费站/时间筛选） ---------- */
  const PROVINCES = ['北京', '河北', '山东', '河南', '江苏', '安徽', '山西', '内蒙古', '陕西', '四川', '重庆', '湖南'];
  const PLATE_PREFIX = ['京', '冀', '鲁', '豫', '苏', '皖', '晋', '蒙', '陕', '川', '渝', '湘'];
  function provinceOf(plate) { const i = PLATE_PREFIX.indexOf(plate.charAt(0)); return PROVINCES[i] || '其他'; }
  const bigScreen = Array.from({ length: 64 }, () => {
    const plate = pick(PLATES);
    const cr = pick([1, 1, 1, 2, 0, 0]);
    const day = randInt(1, 9);
    return {
      plate, province: provinceOf(plate), station: pick(STATIONS), goods: pick(GOODS),
      riskScore: cr === 0 ? randInt(72, 96) : cr === 2 ? randInt(45, 69) : randInt(5, 38),
      result: cr === 1 ? '合格' : cr === 2 ? '待定' : '不合格',
      isFake: cr === 0 && rnd() > 0.55,
      time: `2026-08-0${day} ${String(randInt(0, 23)).padStart(2, '0')}:${String(randInt(0, 59)).padStart(2, '0')}`,
      amount: cr === 0 ? randInt(3, 38) * 1000 : 0,
    };
  });

  /* ---------- 15. 货物主产区可靠性 ---------- */
  const produce = [
    { province: '山东', declared: 186, actual: 172, passRate: 92.5 },
    { province: '云南', declared: 142, actual: 138, passRate: 97.2 },
    { province: '海南', declared: 98, actual: 91, passRate: 93.0 },
    { province: '广西', declared: 121, actual: 104, passRate: 86.0 },
    { province: '四川', declared: 88, actual: 95, passRate: 95.5 },
    { province: '河南', declared: 133, actual: 118, passRate: 88.7 },
    { province: '陕西', declared: 64, actual: 59, passRate: 91.0 },
    { province: '湖南', declared: 57, actual: 53, passRate: 93.8 },
    { province: '江苏', declared: 76, actual: 71, passRate: 94.1 },
    { province: '河北', declared: 102, actual: 84, passRate: 82.4 },
  ];
  produce.forEach(p => { const dev = (p.actual - p.declared) / p.declared * 100; p.dev = +dev.toFixed(1); p.reliability = Math.max(40, Math.min(100, Math.round(p.passRate - Math.abs(dev) * 1.5))); });

  /* ---------- 16. 货物运输周期可靠性 ---------- */
  const cycle = [
    { route: '山东→北京', declared: 9, actual: 10.5, onTime: 78 },
    { route: '云南→广州', declared: 28, actual: 31, onTime: 82 },
    { route: '海南→武汉', declared: 26, actual: 29.5, onTime: 75 },
    { route: '广西→深圳', declared: 8, actual: 9.2, onTime: 85 },
    { route: '四川→西安', declared: 11, actual: 12.8, onTime: 80 },
    { route: '河南→天津', declared: 10, actual: 11.0, onTime: 88 },
    { route: '湖南→上海', declared: 14, actual: 16.5, onTime: 70 },
    { route: '江苏→杭州', declared: 4, actual: 4.3, onTime: 92 },
  ];
  cycle.forEach(c => { c.dev = +(c.actual - c.declared).toFixed(1); });

  /* ---------- 17. 查验人与绿通车关联度 ---------- */
  const inspectorAssoc = [
    { inspector: '稽查员·钱锋', checked: 326, relatedVehicles: 41, repeat: 12, assoc: 38 },
    { inspector: '稽查员·孙琳', checked: 298, relatedVehicles: 38, repeat: 9, assoc: 32 },
    { inspector: '稽查员·马俊', checked: 274, relatedVehicles: 52, repeat: 27, assoc: 71 },
    { inspector: '稽查员·周涛', checked: 251, relatedVehicles: 33, repeat: 8, assoc: 29 },
    { inspector: '稽查员·吴斌', checked: 233, relatedVehicles: 47, repeat: 21, assoc: 63 },
    { inspector: '稽查员·郑凯', checked: 208, relatedVehicles: 29, repeat: 6, assoc: 24 },
  ];
  inspectorAssoc.forEach(x => x.abnormal = x.assoc >= 60);

  /* ---------- 18. 异常通行画像（短期多次上下收费站） ---------- */
  const abnormalPass = [
    { plate: '京A·8F2K9', count: 11, window: 3, stations: 4, first: '08-03 06:12', last: '08-05 23:41', risk: 94 },
    { plate: '鲁C·2W5N7', count: 9, window: 3, stations: 3, first: '08-03 09:20', last: '08-05 21:10', risk: 88 },
    { plate: '苏E·3R7P0', count: 8, window: 4, stations: 3, first: '08-02 11:02', last: '08-05 18:33', risk: 81 },
    { plate: '豫D·9H1K2', count: 7, window: 2, stations: 2, first: '08-04 02:15', last: '08-05 22:50', risk: 85 },
    { plate: '皖F·5X9M4', count: 6, window: 3, stations: 2, first: '08-03 14:40', last: '08-05 19:22', risk: 76 },
    { plate: '晋G·7K2Q8', count: 5, window: 3, stations: 2, first: '08-03 08:00', last: '08-05 16:11', risk: 69 },
  ];

  /* ---------- 19. 综合风险评价（多维雷达） ---------- */
  const riskEval = [
    { plate: '京A·8F2K9', score: 94, dims: { '频次异常': 95, '路线异常': 88, '载重异常': 72, '信用': 90, '关联': 91, '证件': 85 } },
    { plate: '鲁C·2W5N7', score: 88, dims: { '频次异常': 82, '路线异常': 79, '载重异常': 68, '信用': 74, '关联': 86, '证件': 55 } },
    { plate: '豫D·9H1K2', score: 85, dims: { '频次异常': 88, '路线异常': 74, '载重异常': 55, '信用': 80, '关联': 69, '证件': 92 } },
    { plate: '苏E·3R7P0', score: 81, dims: { '频次异常': 70, '路线异常': 66, '载重异常': 60, '信用': 58, '关联': 77, '证件': 48 } },
    { plate: '皖F·5X9M4', score: 76, dims: { '频次异常': 64, '路线异常': 58, '载重异常': 52, '信用': 66, '关联': 60, '证件': 95 } },
    { plate: '蒙H·1N6B5', score: 72, dims: { '频次异常': 55, '路线异常': 50, '载重异常': 90, '信用': 62, '关联': 48, '证件': 40 } },
    { plate: '川K·8L1V2', score: 69, dims: { '频次异常': 52, '路线异常': 46, '载重异常': 63, '信用': 70, '关联': 51, '证件': 42 } },
    { plate: '湘M·6B4W1', score: 66, dims: { '频次异常': 48, '路线异常': 44, '载重异常': 50, '信用': 64, '关联': 45, '证件': 38 } },
  ];

  /* ---------- 20. 假冒绿通检测 ---------- */
  const fakeGreen = {
    types: [
      { type: '品种冒充（非鲜活）', count: 38, rate: 42 },
      { type: '证件/鲜活虚假', count: 27, rate: 30 },
      { type: '货物混装夹层', count: 19, rate: 21 },
      { type: '车头/轴重作弊', count: 7, rate: 7 },
    ],
    cases: [
      { caseId: 'JC20261053', plate: '京A·8F2K9', type: '品种冒充（非鲜活）', station: 'G2 京沪高速·沧州北', operator: '钱锋', time: '2026-08-05', amount: 12800 },
      { caseId: 'JC20261061', plate: '鲁C·2W5N7', type: '证件/鲜活虚假', station: 'G4 京港澳·保定', operator: '马俊', time: '2026-08-05', amount: 8600 },
      { caseId: 'JC20261072', plate: '苏E·3R7P0', type: '货物混装夹层', station: 'G15 沈海·南通', operator: '孙琳', time: '2026-08-04', amount: 5400 },
      { caseId: 'JC20261088', plate: '豫D·9H1K2', type: '品种冒充（非鲜活）', station: 'G30 连霍·郑州', operator: '周涛', time: '2026-08-04', amount: 15200 },
      { caseId: 'JC20261095', plate: '皖F·5X9M4', type: '证件/鲜活虚假', station: 'G60 沪昆·株洲', operator: '吴斌', time: '2026-08-03', amount: 7300 },
    ],
  };

  /* ---------- 21. 权限管理（RBAC） ---------- */
  const permissions = {
    modules: ['稽查大屏', '稽查案件', '深度分析', '查验记录', '预约管理', '系统管理', '数据导出'],
    roles: [
      { role: '稽查主管', desc: '全局指挥与复核', perms: ['稽查大屏', '稽查案件', '深度分析', '查验记录', '预约管理', '系统管理', '数据导出'] },
      { role: '稽查员', desc: '现场查验与初核', perms: ['稽查大屏', '查验记录', '预约管理', '数据导出'] },
      { role: '数据分析师', desc: '模型与专题分析', perms: ['稽查大屏', '深度分析', '数据导出'] },
      { role: '系统管理员', desc: '用户与权限配置', perms: ['系统管理', '稽查大屏'] },
    ],
    users: [
      { name: '马俊', role: '稽查主管', station: '华北分中心', last: '2026-08-05 09:12', status: '在线' },
      { name: '钱锋', role: '稽查员', station: 'G2 京沪·沧州北', last: '2026-08-05 08:40', status: '在线' },
      { name: '孙琳', role: '稽查员', station: 'G4 京港澳·保定', last: '2026-08-05 08:55', status: '在线' },
      { name: '周涛', role: '数据分析师', station: '华东分中心', last: '2026-08-04 17:20', status: '离线' },
      { name: '吴斌', role: '稽查员', station: 'G15 沈海·南通', last: '2026-08-05 09:01', status: '在线' },
      { name: '郑凯', role: '系统管理员', station: '稽查中心', last: '2026-08-05 07:30', status: '在线' },
    ],
  };

  /* ---------- 22. 操作日志 ---------- */
  const oplog = Array.from({ length: 18 }, () => {
    const acts = ['导出稽查报表', '复核案件 JC20261053', '调整风险阈值', '查看知识图谱', '修改用户权限', '归档工单 JC20261012', '重置北斗轨迹', '新增黑名单车牌'];
    return {
      time: `2026-08-0${randInt(1, 9)} ${String(randInt(0, 23)).padStart(2, '0')}:${String(randInt(0, 59)).padStart(2, '0')}`,
      user: pick(['马俊', '钱锋', '孙琳', '周涛', '郑凯']),
      action: pick(acts),
      ip: `10.20.${randInt(1, 30)}.${randInt(2, 250)}`,
      result: pick(['成功', '成功', '成功', '成功', '失败']),
    };
  });

  global.M = {
    appointments, inspections, algorithm, reportCatalog, auditCases,
    correlation, chisquare, anomalies, dualLimit, beidou, credits, graph, mobile,
    bigScreen, produce, cycle, inspectorAssoc, abnormalPass, riskEval, fakeGreen, permissions, oplog,
    PROVINCES, PLATE_PREFIX,
    PLATES, GOODS, DRIVERS, STATIONS, ORG,
  };
  global.UI = UI;
})(window);
