/* 内联 SVG 图标集（24x24，stroke 风格）。返回字符串，可直接插入 innerHTML。 */
(function (global) {
  const P = (d, opts = {}) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${opts.extra || ''}>${d}</svg>`;

  const ICONS = {
    dashboard: P('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
    calendar: P('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>'),
    clipboard: P('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v3h6V3M9 12h6M9 16h4"/>'),
    brain: P('<path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-1 5.8A3 3 0 0 0 8 17a3 3 0 0 0 4 2 3 3 0 0 0 4-2 3 3 0 0 0 3-5.2A3 3 0 0 0 18 6a3 3 0 0 0-3-3 3 3 0 0 0-3 1.5A3 3 0 0 0 9 3Z"/><path d="M12 5v14"/>'),
    chart: P('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    search: P('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    filter: P('<path d="M3 5h18l-7 8v6l-4 2v-8z"/>'),
    car: P('<path d="M5 16h14M6 16v2M18 16v2"/><path d="M3 13l2-5a2 2 0 0 1 1.9-1.3h10.2A2 2 0 0 1 19 8l2 5v3H3z"/>'),
    camera: P('<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-2h5L16 7"/>'),
    user: P('<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>'),
    users: P('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 5a3.5 3.5 0 0 1 0 7M17 20a6.5 6.5 0 0 0-2-4.6"/>'),
    shield: P('<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="m9 12 2 2 4-4"/>'),
    alert: P('<path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17h.01"/>'),
    network: P('<circle cx="5" cy="6" r="2.4"/><circle cx="19" cy="6" r="2.4"/><circle cx="12" cy="18" r="2.4"/><path d="M6.7 7.4 10.5 16M17.3 7.4 13.5 16M7 6h10"/>'),
    map: P('<path d="m9 4 6 2 6-2v15l-6 2-6-2-6 2V6z"/><path d="M9 4v15M15 6v15"/>'),
    route: P('<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H14a3.5 3.5 0 0 0 0-7H10a3.5 3.5 0 0 1 0-7h5.5"/>'),
    gauge: P('<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-5"/><circle cx="12" cy="18" r="1.4"/>'),
    scale: P('<path d="M12 3v18M5 7h14M5 7l-3 6h6zM19 7l-3 6h6z"/><path d="M5 13a3 3 0 0 0 6 0M13 13a3 3 0 0 0 6 0"/>'),
    truck: P('<path d="M2 7h11v9H2zM13 10h5l3 3v3h-8z"/><circle cx="6" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>'),
    scan: P('<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>'),
    bell: P('<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10 19a2 2 0 0 0 4 0"/>'),
    settings: P('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'),
    download: P('<path d="M12 3v12M7 11l5 4 5-4M4 21h16"/>'),
    refresh: P('<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>'),
    plus: P('<path d="M12 5v14M5 12h14"/>'),
    check: P('<path d="m5 13 4 4L19 7"/>'),
    star: P('<path d="M12 3l2.9 5.9 6.1.9-4.5 4.4 1.1 6.2L12 17.8 6.4 20.4l1.1-6.2L3 9.8l6.1-.9z"/>'),
    clock: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    location: P('<path d="M12 21s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
    handshake: P('<path d="m3 12 4-4 5 4 5-4 4 4-4 4-5-4-5 4z"/>'),
    flag: P('<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>'),
    layers: P('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'),
    arrowRight: P('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    arrowLeft: P('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    close: P('<path d="M6 6l12 12M18 6 6 18"/>'),
    dots: P('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'),
    image: P('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 4 4 3-3 4 4"/>'),
    signal: P('<path d="M3 18h2v3H3zM8 13h2v8H8zM13 9h2v12h-2zM18 4h2v17h-2z"/>'),
    battery: P('<rect x="2" y="8" width="18" height="9" rx="2"/><path d="M22 11v3"/><rect x="4" y="10" width="12" height="5" rx="1" fill="currentColor" stroke="none"/>'),
    doc: P('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>'),
    play: P('<path d="M7 4v16l13-8z"/>'),
    pause: P('<path d="M8 5v14M16 5v14"/>'),
    wave: P('<path d="M2 12c2 0 2-5 4-5s2 10 4 10 2-10 4-10 2 5 4 5 2-2 2-2"/>'),
    phone: P('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
    logout: P('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 12H3M6 8l-3 4 3 4"/>'),
    leaf: P('<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z"/><path d="M5 19c4-4 7-7 11-9"/>'),
  };

  global.Icon = (name, cls = '') =>
    (ICONS[name] || ICONS.doc).replace('<svg ', `<svg class="${cls}" `);
})(window);
