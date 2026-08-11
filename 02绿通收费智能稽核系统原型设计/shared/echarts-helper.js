/* ============================================================
   绿通收费智能稽查系统 · ECharts 交互图表助手（三端共享）
   依赖：shared/echarts.min.js（本地化，离线可用）
   提供：ECh.line / bar / hbar / pie / gauge / init
   支持 opt.dark 深色大屏主题；窗口缩放自动 resize。
   用法：
     <div class="chart" id="c_trend" data-h="300"></div>
     ECh.line('c_trend', values, labels, { color: ECh.C.primary });
   ============================================================ */
(function (global) {
  if (typeof echarts === 'undefined') {
    console.error('[ECh] 请先引入 shared/echarts.min.js');
    return;
  }

  var LIGHT = { text: '#1f2733', text2: '#5b6573', axis: '#e6e9f0', split: '#f0f2f6', tipBg: 'rgba(255,255,255,.96)', tipBorder: '#e6e9f0' };
  var DARK  = { text: '#e6edf3', text2: '#9aa7b4', axis: 'rgba(255,255,255,.18)', split: 'rgba(255,255,255,.06)', tipBg: 'rgba(20,24,33,.95)', tipBorder: 'rgba(255,255,255,.14)' };

  var C = {
    primary: '#18a058', info: '#2080f0', warning: '#f0a020',
    danger: '#e34d59', purple: '#7c3aed', cyan: '#0ea5e9'
  };
  var PALETTE = [C.primary, C.info, C.warning, C.danger, C.purple, C.cyan];

  var _inst = [];

  function el(id) {
    var d = typeof id === 'string' ? document.getElementById(id) : id;
    if (!d) return null;
    if (!d.style.height) d.style.height = (d.dataset.h || '300') + 'px';
    return d;
  }
  function tc(dark) { return dark ? DARK : LIGHT; }
  function hexA(hex, a) {
    hex = (hex || '#18a058').replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(function (x) { return x + x; }).join('');
    var r = parseInt(hex.slice(0, 2), 16), g = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }
  function init(id, opt) {
    var d = el(id); if (!d) return null;
    var c = echarts.init(d, null, { renderer: 'canvas' });
    c.setOption(opt); _inst.push(c);
    return c;
  }
  function axis(type, data, dark, extra) {
    var t = tc(dark);
    return Object.assign({
      type: type, data: data,
      axisLine: { lineStyle: { color: t.axis } },
      axisLabel: { color: t.text2, fontSize: 11 },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: t.split } }
    }, extra || {});
  }
  function tip(dark, trigger) {
    var t = tc(dark);
    return {
      trigger: trigger || 'axis', backgroundColor: t.tipBg, borderColor: t.tipBorder, borderWidth: 1,
      textStyle: { color: t.text, fontSize: 12 },
      extraCssText: 'box-shadow:0 6px 20px rgba(0,0,0,' + (dark ? '.35' : '.12') + ');border-radius:8px;'
    };
  }

  function line(id, values, labels, opt) {
    opt = opt || {}; var dark = !!opt.dark, t = tc(dark), color = opt.color || C.primary;
    return init(id, {
      color: [color], grid: { left: 46, right: 18, top: 28, bottom: 32 },
      tooltip: tip(dark, 'axis'),
      xAxis: axis('category', labels, dark, { boundaryGap: false, splitLine: { show: false } }),
      yAxis: axis('value', null, dark),
      series: [{
        type: 'line', smooth: true, symbol: 'circle', symbolSize: 6, data: values,
        lineStyle: { width: 2.6, color: color }, itemStyle: { color: color },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: hexA(color, 0.32) }, { offset: 1, color: hexA(color, 0.02) }]) }
      }]
    });
  }

  function bar(id, labels, values, opt) {
    opt = opt || {}; var dark = !!opt.dark, t = tc(dark), color = opt.color || C.primary;
    return init(id, {
      grid: { left: 46, right: 18, top: 24, bottom: 40 },
      tooltip: tip(dark, 'axis'),
      xAxis: axis('category', labels, dark, { splitLine: { show: false } }),
      yAxis: axis('value', null, dark),
      series: [{
        type: 'bar', data: values, barMaxWidth: 26,
        itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: color }, { offset: 1, color: hexA(color, 0.55) }]), borderRadius: [4, 4, 0, 0] },
        label: { show: !!opt.label, position: 'top', color: t.text2, fontSize: 11 }
      }]
    });
  }

  function multibar(id, labels, seriesArr, opt) {
    opt = opt || {}; var dark = !!opt.dark, t = tc(dark);
    return init(id, {
      color: seriesArr.map(function (s) { return s.color || C.primary; }),
      grid: { left: 46, right: 18, top: 38, bottom: 40 },
      tooltip: tip(dark, 'axis'),
      legend: opt.legend ? { top: 4, right: 8, textStyle: { color: t.text2, fontSize: 11 }, itemWidth: 12, itemHeight: 12 } : { show: false },
      xAxis: axis('category', labels, dark, { splitLine: { show: false } }),
      yAxis: axis('value', null, dark),
      series: seriesArr.map(function (s) {
        var col = s.color || C.primary;
        return { name: s.name, type: 'bar', data: s.data, barMaxWidth: 22,
          itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: col }, { offset: 1, color: hexA(col, 0.55) }]), borderRadius: [4, 4, 0, 0] },
          label: { show: !!opt.label, position: 'top', color: t.text2, fontSize: 11 } };
      })
    });
  }

  function multiline(id, labels, seriesArr, opt) {
    opt = opt || {}; var dark = !!opt.dark, t = tc(dark);
    return init(id, {
      color: seriesArr.map(function (s) { return s.color || C.primary; }),
      grid: { left: 46, right: 18, top: 38, bottom: 32 },
      tooltip: tip(dark, 'axis'),
      legend: opt.legend ? { top: 4, right: 8, textStyle: { color: t.text2, fontSize: 11 }, itemWidth: 12, itemHeight: 12 } : { show: false },
      xAxis: axis('category', labels, dark, { boundaryGap: false, splitLine: { show: false } }),
      yAxis: axis('value', null, dark),
      series: seriesArr.map(function (s) {
        var col = s.color || C.primary;
        return { name: s.name, type: 'line', smooth: true, symbol: 'circle', symbolSize: 6, data: s.data,
          lineStyle: { width: 2.6, color: col }, itemStyle: { color: col },
          areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: hexA(col, 0.28) }, { offset: 1, color: hexA(col, 0.02) }]) } };
      })
    });
  }

  function hbar(id, labels, values, opt) {
    opt = opt || {}; var dark = !!opt.dark, t = tc(dark), color = opt.color || C.primary;
    return init(id, {
      grid: { left: 92, right: 40, top: 16, bottom: 16 },
      tooltip: tip(dark, 'axis'),
      xAxis: axis('value', null, dark),
      yAxis: axis('category', labels, dark, { splitLine: { show: false } }),
      series: [{
        type: 'bar', data: values, barMaxWidth: 16,
        itemStyle: { color: color, borderRadius: [0, 4, 4, 0] },
        label: { show: true, position: 'right', color: t.text2, fontSize: 11 }
      }]
    });
  }

  function pie(id, data, opt) {
    opt = opt || {}; var dark = !!opt.dark, t = tc(dark);
    return init(id, {
      color: data.map(function (d) { return d.color || C.primary; }),
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)', backgroundColor: t.tipBg, borderColor: t.tipBorder, textStyle: { color: t.text, fontSize: 12 } },
      legend: opt.legend ? { bottom: 0, left: 'center', textStyle: { color: t.text2, fontSize: 12 }, itemWidth: 12, itemHeight: 12 } : { show: false },
      graphic: opt.centerText ? [{ type: 'text', left: 'center', top: 'middle', style: { text: String(opt.centerText), textAlign: 'center', fill: t.text, fontSize: 20, fontWeight: 'bold' } }] : undefined,
      series: [{
        type: 'pie',
        radius: opt.donut === false ? ['0%', '68%'] : ['42%', '68%'],
        center: ['50%', opt.legend ? '44%' : '50%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: dark ? '#11161f' : '#fff', borderWidth: 2, borderRadius: 4 },
        label: opt.legend ? { show: false } : { color: t.text, fontSize: 12, formatter: '{b}\n{c}' },
        labelLine: opt.legend ? { show: false } : { length: 10, length2: 10 },
        data: data.map(function (d) { return { name: d.label, value: d.value }; })
      }]
    });
  }

  function gauge(id, value, opt) {
    opt = opt || {}; var dark = !!opt.dark, t = tc(dark), color = opt.color || C.primary;
    return init(id, {
      series: [{
        type: 'gauge', min: 0, max: 100, startAngle: 210, endAngle: -30,
        progress: { show: true, width: 14, itemStyle: { color: color } },
        axisLine: { lineStyle: { width: 14, color: [[1, t.split]] } },
        axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false },
        pointer: { show: false }, anchor: { show: false },
        detail: { valueAnimation: true, formatter: '{value}%', color: t.text, fontSize: 24, offsetCenter: [0, '6%'] },
        title: { show: !!opt.label, offsetCenter: [0, '32%'], color: t.text2, fontSize: 12 },
        data: [{ value: value, name: opt.label || '' }]
      }]
    });
  }

  function radar(id, indicators, series, opt) {
    opt = opt || {}; var dark = !!opt.dark, t = tc(dark);
    var palette = opt.colors || PALETTE;
    return init(id, {
      color: palette,
      tooltip: { trigger: 'item', backgroundColor: t.tipBg, borderColor: t.tipBorder, textStyle: { color: t.text, fontSize: 12 } },
      legend: opt.legend ? { bottom: 0, left: 'center', textStyle: { color: t.text2, fontSize: 12 }, itemWidth: 12, itemHeight: 12 } : { show: false },
      radar: {
        indicator: indicators,
        axisName: { color: t.text2, fontSize: 11 },
        splitLine: { lineStyle: { color: t.split } },
        splitArea: { areaStyle: { color: [hexA(C.primary, 0.05), hexA(C.info, 0.05)] } },
        axisLine: { lineStyle: { color: t.split } }
      },
      series: [{
        type: 'radar', symbolSize: 5,
        data: series.map(function (s, i) {
          var col = palette[i % palette.length];
          return { name: s.name, value: s.value,
            areaStyle: { color: hexA(col, 0.20) },
            lineStyle: { width: 2, color: col },
            itemStyle: { color: col } };
        })
      }]
    });
  }

  window.addEventListener('resize', function () {
    _inst.forEach(function (c) { try { c.resize(); } catch (e) {} });
  });

  global.ECh = {
    line: line, bar: bar, hbar: hbar, pie: pie, gauge: gauge, radar: radar, init: init,
    multibar: multibar, multiline: multiline,
    colors: PALETTE, C: C,
    resizeAll: function () { _inst.forEach(function (c) { try { c.resize(); } catch (e) {} }); },
    disposeAll: function () { _inst.forEach(function (c) { try { c.dispose(); } catch (e) {} }); _inst = []; }
  };
})(window);
