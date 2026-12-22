// Bulutlardan yeryüzüne iniş. Bağımlılık yok, WebGL2.
// Tek değer her şeyi sürer: p (0 = bulutların üstü, 1 = yeryüzü). p, kaydırmanın yumuşatılmış hâlidir.
(function () {
  var KOK = (document.currentScript && document.currentScript.dataset.kok) || '';
  var html = document.documentElement, sahne = document.getElementById('sahne'), yol = document.getElementById('yol');
  var ipucu = document.getElementById('ipucu'), logo = document.getElementById('logo');
  var dalga = document.getElementById('dalga'), yerResim = document.getElementById('yer-resim');
  var azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function sik(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function gec(a, b, x) { x = sik((x - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); }
  function ara(a, b, k) { return a + (b - a) * k; }

  // ---- kaydırma -------------------------------------------------------------
  var hedef = 0, p = 0;
  function oku() {
    var r = yol.getBoundingClientRect(), u = r.height - sahne.offsetHeight;
    hedef = u > 0 ? sik(-r.top / u) : 0;
  }
  addEventListener('scroll', oku, { passive: true }); addEventListener('resize', oku); oku(); p = hedef;

  function dom(q) {
    ipucu.style.opacity = 1 - sik(q / 0.04);
    logo.style.opacity = 1 - gec(0.16, 0.30, q) * (1 - gec(0.60, 0.74, q)) ;
    dalga.style.visibility = q > 0.42 ? 'hidden' : 'visible';
  }

  function sabit() {
    html.classList.remove('cloud-flight'); html.classList.add('cloud-static');
    var vakit = '';
    (function v() { var y = guncelle().vakit; if (y !== vakit) { vakit = y; yerResim.src = KOK + 'yer-' + y + '.webp'; } setTimeout(v, 1000); })();
    (function d() { p += (hedef - p) * 0.1; dom(p); yerResim.style.opacity = gec(0.3, 0.6, p); requestAnimationFrame(d); })();
  }

  // ---- saat, güneş ve renkler -----------------------------------------------
  function simdi() { return window.__an || Date.now(); }
  // Konum: sunucu yaklaşık konumu verdiyse o (window.__konum), yoksa saat diliminin şehri, o da yoksa saat farkı.
  var SEHIR = { 'Europe/Istanbul': [41, 29], 'Europe/Podgorica': [42.4, 19.3], 'Europe/Belgrade': [44.8, 20.5], 'Europe/Sarajevo': [43.9, 18.4], 'Europe/Zagreb': [45.8, 16], 'Europe/Athens': [38, 23.7], 'Europe/Sofia': [42.7, 23.3], 'Europe/Bucharest': [44.4, 26.1],
    'Europe/London': [51.5, 0], 'Europe/Dublin': [53.3, -6.3], 'Europe/Lisbon': [38.7, -9.1], 'Europe/Madrid': [40.4, -3.7], 'Europe/Paris': [48.9, 2.4], 'Europe/Brussels': [50.8, 4.4], 'Europe/Amsterdam': [52.4, 4.9], 'Europe/Berlin': [52.5, 13.4], 'Europe/Zurich': [47.4, 8.5], 'Europe/Vienna': [48.2, 16.4], 'Europe/Rome': [41.9, 12.5], 'Europe/Prague': [50.1, 14.4], 'Europe/Budapest': [47.5, 19], 'Europe/Warsaw': [52.2, 21], 'Europe/Copenhagen': [55.7, 12.6], 'Europe/Stockholm': [59.3, 18.1], 'Europe/Oslo': [59.9, 10.8], 'Europe/Helsinki': [60.2, 24.9], 'Europe/Kiev': [50.5, 30.5], 'Europe/Kyiv': [50.5, 30.5], 'Europe/Moscow': [55.8, 37.6],
    'Asia/Nicosia': [35.2, 33.4], 'Asia/Baku': [40.4, 49.9], 'Asia/Tbilisi': [41.7, 44.8], 'Asia/Tehran': [35.7, 51.4], 'Asia/Dubai': [25.2, 55.3], 'Asia/Riyadh': [24.7, 46.7], 'Asia/Qatar': [25.3, 51.5], 'Asia/Jerusalem': [31.8, 35.2], 'Africa/Cairo': [30, 31.2], 'Africa/Johannesburg': [-26.2, 28], 'Africa/Lagos': [6.5, 3.4], 'Africa/Nairobi': [-1.3, 36.8], 'Asia/Kolkata': [22, 78], 'Asia/Calcutta': [22, 78], 'Asia/Bangkok': [13.8, 100.5], 'Asia/Singapore': [1.4, 103.8], 'Asia/Jakarta': [-6.2, 106.8], 'Asia/Shanghai': [31.2, 121.5], 'Asia/Hong_Kong': [22.3, 114.2], 'Asia/Seoul': [37.6, 127], 'Asia/Tokyo': [35.7, 139.7],
    'Australia/Perth': [-31.9, 115.9], 'Australia/Sydney': [-33.9, 151.2], 'Australia/Melbourne': [-37.8, 145], 'Australia/Brisbane': [-27.5, 153], 'Pacific/Auckland': [-36.8, 174.8], 'America/New_York': [40.7, -74], 'America/Toronto': [43.7, -79.4], 'America/Chicago': [41.9, -87.6], 'America/Denver': [39.7, -105], 'America/Phoenix': [33.4, -112], 'America/Los_Angeles': [34, -118.2], 'America/Vancouver': [49.3, -123.1], 'America/Mexico_City': [19.4, -99.1], 'America/Bogota': [4.7, -74.1], 'America/Lima': [-12, -77], 'America/Santiago': [-33.4, -70.7], 'America/Sao_Paulo': [-23.5, -46.6], 'America/Argentina/Buenos_Aires': [-34.6, -58.4], 'America/Buenos_Aires': [-34.6, -58.4] };
  var konum = window.__konum || (function () {
    try { var z = SEHIR[Intl.DateTimeFormat().resolvedOptions().timeZone]; if (z) return z; } catch (e) {}
    return [38, -new Date(new Date().getFullYear(), 0, 1).getTimezoneOffset() / 4];
  })();
  // Güneşin yüksekliği (derece) ve saat açısı (öğlenden önce eksi, sonra artı). NOAA yaklaşık formülü.
  function gunes(ms, enlem, boylam) {
    var r = Math.PI / 180, n = ms / 86400000 + 2440587.5 - 2451545, g = (357.528 + 0.9856003 * n) * r, L = 280.46 + 0.9856474 * n;
    var l = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * r, e = 23.439 * r, dek = Math.asin(Math.sin(e) * Math.sin(l));
    var sag = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / r, H = 280.46062 + 360.98564737 * n + boylam - sag;
    H = ((H + 180) % 360 + 360) % 360 - 180;
    return { yuk: Math.asin(Math.sin(enlem * r) * Math.sin(dek) + Math.cos(enlem * r) * Math.cos(dek) * Math.cos(H * r)) / r, aci: H, dek: dek / r };
  }
  // Renk anahtarları. Sıra: 0 ufuk, 1 ufuk (güneş yönü), 2-3 alçak gök, 4-5 orta gök, 6 tepe, 7 ufuk parıltısı, 8-9 bulut ışığı, 10-11 bulut gölgesi,
  // 12 sığ deniz, 13 derin deniz, 14-16 bulutun içi (gölge, ışık, uzak), 17 gök ışığı, 18 doğrudan ışık, 19 üstteki bulutların rengi.
  var R = {
    gece: [.030,.052,.125, .046,.068,.150, .022,.044,.120, .030,.052,.128, .011,.024,.082, .013,.026,.084, .005,.011,.044, 0,0,0, .080,.098,.175, .088,.104,.180, .022,.031,.073, .024,.033,.075, .010,.026,.050, .004,.010,.032, .13,.17,.30, .28,.34,.52, .14,.18,.32, .070,.095,.190, 0,0,0, .42,.48,.66],
    kor:  [.130,.100,.230, .480,.200,.160, .085,.070,.210, .260,.110,.200, .028,.038,.145, .055,.042,.155, .010,.018,.075, .160,.050,.020, .130,.100,.210, .360,.160,.180, .035,.038,.100, .080,.050,.120, .020,.045,.080, .006,.014,.050, .34,.30,.50, .52,.48,.64, .34,.29,.47, .150,.135,.270, .060,.035,.040, .66,.66,.80],
    korS: [.100,.120,.250, .440,.240,.220, .062,.090,.230, .230,.140,.230, .020,.048,.160, .042,.056,.175, .008,.024,.085, .130,.052,.030, .120,.120,.230, .340,.190,.210, .032,.044,.110, .072,.060,.130, .018,.050,.088, .005,.017,.055, .31,.34,.53, .50,.52,.67, .31,.33,.50, .135,.155,.280, .055,.038,.040, .64,.69,.82],
    aksam:[.500,.290,.470, 1.100,.500,.240, .460,.240,.470, .920,.400,.380, .120,.135,.390, .255,.165,.410, .040,.062,.225, .450,.189,.072, .620,.340,.500, 1.300,.600,.340, .135,.115,.290, .400,.200,.330, .075,.150,.230, .018,.040,.125, .66,.50,.74, .97,.84,.88, .72,.50,.68, .430,.370,.680, 2.700,1.150,.580, 1.,.95,.95],
    safak:[.440,.420,.600, 1.100,.640,.460, .400,.360,.600, .950,.530,.480, .105,.190,.460, .270,.260,.500, .035,.085,.270, .400,.210,.110, .600,.460,.600, 1.250,.740,.560, .140,.160,.340, .380,.280,.420, .070,.170,.240, .016,.050,.130, .60,.60,.78, .95,.89,.90, .68,.62,.76, .410,.420,.690, 2.500,1.250,.800, 1.,.96,.95],
    altin:[.460,.480,.660, 1.150,.720,.380, .340,.400,.660, .900,.600,.440, .085,.220,.540, .170,.260,.540, .020,.100,.350, .380,.210,.080, .950,.760,.720, 1.350,.880,.540, .260,.300,.480, .450,.330,.390, .045,.290,.350, .011,.090,.210, .66,.66,.84, 1.,.93,.89, .74,.70,.79, .500,.570,.800, 3.100,1.950,1.080, 1.,.98,.96],
    altinS:[.380,.500,.740, 1.050,.780,.540, .270,.410,.720, .780,.620,.560, .065,.230,.570, .130,.270,.570, .016,.105,.365, .320,.200,.110, .980,.860,.830, 1.300,.960,.700, .300,.380,.580, .450,.400,.480, .040,.310,.370, .009,.100,.225, .65,.70,.87, 1.,.95,.92, .72,.74,.84, .500,.600,.820, 3.000,2.080,1.350, 1.,.98,.97],
    gunduz:[.220,.530,.900, .450,.670,.920, .110,.390,.790, .150,.430,.810, .030,.240,.620, .034,.245,.620, .010,.125,.420, 0,0,0, 1.10,1.11,1.11, 1.10,1.11,1.11, .420,.580,.780, .420,.580,.780, .030,.420,.460, .006,.135,.270, .62,.80,.95, 1.,1.,1., .66,.84,.97, .330,.450,.660, 2.150,1.930,1.560, 1.,1.,1.]
  };
  var BASAMAK = [[-15, 'gece', 'gece'], [-7, 'korS', 'kor'], [-1.5, 'safak', 'aksam'], [6, 'altinS', 'altin'], [17, 'gunduz', 'gunduz']];
  // Ayın yüksekliği ve saat açısı (Meeus, başlıca terimler; yaklaşık yarım derece).
  function ayYeri(ms, enlem, boylam) {
    var r = Math.PI / 180, n = ms / 86400000 + 2440587.5 - 2451545, S = function (x) { return Math.sin(x * r); };
    var A = 134.963 + 13.064993 * n, D = 297.850 + 12.190749 * n, M = 357.529 + 0.9856003 * n, F = 93.272 + 13.229350 * n;
    var l = (218.316 + 13.176396 * n + 6.289 * S(A) + 1.274 * S(2 * D - A) + 0.658 * S(2 * D) + 0.214 * S(2 * A) - 0.186 * S(M) - 0.114 * S(2 * F)) * r;
    var b = (5.128 * S(F) + 0.281 * S(A + F) + 0.278 * S(A - F) + 0.173 * S(2 * D - F)) * r, e = 23.439 * r;
    var dek = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l));
    var sag = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)) / r, H = 280.46062 + 360.98564737 * n + boylam - sag;
    return { dek: dek / r, aci: ((H + 180) % 360 + 360) % 360 - 180 };
  }
  // Gökteki yol: 0 doğuş, 0.5 tepe, 1 batış, 1-2 ufkun altı. tepe: o günkü en yüksek nokta (kışın alçak, yazın yüksek).
  function yolUstunde(dek, H, enlem) {
    var r = Math.PI / 180, H0 = yariGun(dek, enlem, -0.6), f = Math.abs(H) <= H0 ? 0.5 + H / (2 * H0) : H > 0 ? 1 + (H - H0) / (360 - 2 * H0) : 1 + (H + 360 - H0) / (360 - 2 * H0);
    return { f: f, tepe: 0.29 + 0.08 * sik((90 - Math.abs(enlem - dek) - 22) / 45) };
  }
  function yariGun(dek, enlem, yuk) { // güneşin verilen yüksekliğe indiği saat açısı
    var r = Math.PI / 180, c = (Math.sin(yuk * r) - Math.sin(enlem * r) * Math.sin(dek * r)) / (Math.cos(enlem * r) * Math.cos(dek * r));
    return Math.acos(Math.max(-0.985, Math.min(0.985, c))) / r;
  }
  // Gün sekiz duraktır. Ziyaretçi, saatine en yakın durağı görür; sayfa açıkken sıradaki durağa yumuşakça geçilir.
  var DURAK = ['Gece yarısı', 'Şafak', 'Gün doğumu', 'Kuşluk', 'Öğle', 'İkindi', 'Gün batımı', 'Akşam'];
  function duraklar(ms) { // her durağın saat açısı
    var d = gunes(ms, konum[0], konum[1]).dek, y = function (h) { return yariGun(d, konum[0], h); }, H0 = y(-0.6);
    return [-180, -Math.min(y(-6), 172), -y(1.8), -H0 * 0.42, 0, H0 * 0.60, Math.min(y(-1.6), 168), Math.min(y(-7.5), 174)];
  }
  function sahneKur(ms) {
    var d = duraklar(ms), H = gunes(ms, konum[0], konum[1]).aci, no = 0, en = 999, i, k, a, b;
    if (window.__durak >= 0) no = window.__durak;
    else for (i = 0; i < 8; i++) { k = Math.abs(((H - d[i]) % 360 + 540) % 360 - 180); if (k < en) { en = k; no = i; } }
    // Güneş ufkun 10,5 derece altına inince gökte renk kalmaz: ötesi gecedir. Gece boyunca ay iki saatte bir ilerler.
    var elle = window.__durak >= 0, ara2 = !elle && (no === 0 || (no === 1 || no === 7) && gunes(ms, konum[0], konum[1]).yuk < -10.5);
    if (ara2) no = 0;
    var fark = ((d[no] - H) % 360 + 540) % 360 - 180; if (window.__durak >= 0) fark = d[no] - H;
    var an = ms + fark / 360 * 86400000, g = gunes(an, konum[0], konum[1]), h = g.yuk; H = d[no];
    if (ara2) { an = Math.round(ms / 7200000) * 7200000; no = 8 + Math.floor(ms / 7200000 + 0.5) % 12; }
    var yan = no === 0 || no > 7 || no === 4 ? 0.5 : H < 0 ? 0 : 1; // 0 sabah, 1 akşam
    for (i = 0; i < BASAMAK.length - 2 && h > BASAMAK[i + 1][0];) i++;
    a = BASAMAK[i]; b = BASAMAK[i + 1]; k = sik((h - a[0]) / (b[0] - a[0])); k = k * k * (3 - 2 * k) * 0.5 + k * 0.5;
    var v = new Float64Array(76);
    for (var j = 0; j < 60; j++) v[j] = ara(ara(R[a[1]][j], R[a[2]][j], yan), ara(R[b[1]][j], R[b[2]][j], yan), k);
    var ogle = gec(9, 26, h), s = yolUstunde(g.dek, H, konum[0]), m = ayYeri(an, konum[0], konum[1]), y = yolUstunde(m.dek, m.aci, konum[0]);
    v.set([(1 - ogle) * yan, ogle, (1 - ogle) * (1 - yan),                                               // 60 ışık: sağdan, tepeden, soldan
      (1 - yan) * gec(-10, -1, h) * (1 - gec(4, 16, h)), 1 - gec(-15, -6, h), 1 - gec(-8, -0.5, h), gec(-0.6, 1.2, h), // 63 sis, yıldız, kıyı ışıkları, güneş
      1 - gec(-13, 0, h), ara(0.80, 1.5, 1 - gec(-6, 7, h)), yan, s.f, s.tepe, y.f, y.tepe, ayEvresi(an).aci], 60);     // 67 gece, ay parlaklığı, yan, güneş yolu, ay yolu, evre
    return { no: no, v: v, vakit: h < -7 ? 'gece' : h > 11 ? 'gunduz' : H < 0 ? 'safak' : 'aksam', an: an };
  }
  function kisa(a, b, k) { var f = ((b - a) % 2 + 3) % 2 - 1; return a + f * k; } // yörüngede kısa yoldan
  var hava = { no: -1, uR: new Float32Array(60) }, eski = null, yeni = null, bas = 0, sure = 1, bakis = -1e9;
  function guncelle() {
    var t = performance.now();
    if (t - bakis > 5000 || window.__durak !== hava.elle || window.__deneme) {
      bakis = t; var ilk = !yeni, elle = window.__durak !== hava.elle; hava.elle = window.__durak;
      var y = sahneKur(simdi());
      if (ilk || window.__deneme) { eski = y.v; bas = -1e9; } else if (y.no !== hava.no || elle) { eski = hava.v.slice(); bas = t; sure = elle ? 2600 : 24000; }
      yeni = y.v; hava.no = y.no; hava.vakit = y.vakit; hava.ad = y.no > 7 ? 'Gece' : DURAK[y.no]; hava.an = y.an;
    }
    var k = sik((t - bas) / sure); if (k === 1 && hava.son === yeni) return hava; hava.son = k === 1 ? yeni : null; k = k * k * (3 - 2 * k);
    var v = hava.v = new Float64Array(76), i; for (i = 0; i < 76; i++) v[i] = ara(eski[i], yeni[i], k);
    v[70] = kisa(eski[70], yeni[70], k); v[72] = kisa(eski[72], yeni[72], k); if (Math.abs(eski[74] - yeni[74]) > 180) v[74] = yeni[74];
    for (i = 0; i < 60; i++) hava.uR[i] = v[i];
    hava.uIs = [v[60], v[61], v[62]]; hava.uS = [v[63], v[64], v[65], v[66]]; hava.gece = v[67]; hava.ayParlak = v[68];
    html.style.setProperty('--gece', (hava.gece * 0.86).toFixed(3));
    return hava;
  }
  // Yörünge elipsi: solda doğar, güneyde tepeye çıkar, sağda batar (güney yarımkürede tersi). Genişliği ekrana göre.
  var YON = konum[0] < 0 ? -1 : 1;
  function yer(f, tepe, oran) { var g = Math.min(0.95, oran * 0.42), a = f * Math.PI, y = Math.sin(a) * tepe, x = -Math.cos(a) * g * YON, u = Math.hypot(x, y, 1); return [x / u, y / u, -1 / u]; }
  function gokCisimleri(oran) {
    var v = hava.v, a = v[74] * Math.PI / 180, r = Math.PI / 180, m = yer(v[72], v[73], oran), g = yer(v[70], v[71], oran), f = ((v[72] % 2) + 2) % 2;
    var gx = Math.max(-0.5, Math.min(0.5, (v[69] * 2 - 1) * 0.5)) * YON * Math.min(1, oran / 1.5), u = Math.hypot(gx, 1), ust = f < 1 ? gec(0.02, 0.14, f) * (1 - gec(0.86, 0.98, f)) : 0;
    var guc = window.__aysiz || f > 1.04 && f < 1.96 ? -1 : Math.pow((1 - Math.cos(a)) / 2, 1.5) * ust, o = gec(0.25, 0.45, f) * (1 - gec(0.55, 0.75, f)), sol = f < 0.5 ? 1 : 0; if (YON < 0) sol = 1 - sol;
    return { gunes: g, kizil: [gx / u, 0, -1 / u], ay: [Math.sin(a), 0, -Math.cos(a), guc], ayYon: m,
      ayEgik: -0.85 * Math.cos(Math.min(1, Math.max(0, f)) * Math.PI) + (YON < 0 ? Math.PI : 0), isAy: [(1 - sol) * (1 - o), o, sol * (1 - o)] };
  }

  // ---- ayın evresi ----------------------------------------------------------
  // Meeus, Astronomical Algorithms, 48. bölüm. aci: 0 yeniay, 90 ilk dördün, 180 dolunay, 270 son dördün. oran: aydınlık kısım.
  function ayEvresi(ms) {
    var T = (ms / 86400000 + 2440587.5 + 0.0008 - 2451545) / 36525, r = Math.PI / 180;
    var D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, A = 134.9633964 + 477198.8675055 * T;
    var S = function (x) { return Math.sin(x * r); };
    var e = D + 6.289 * S(A) - 2.100 * S(M) + 1.274 * S(2 * D - A) + 0.658 * S(2 * D) + 0.214 * S(2 * A) + 0.110 * S(D);
    e = ((e % 360) + 360) % 360;
    return { aci: e, oran: (1 - Math.cos(e * r)) / 2 };
  }

  // ---- WebGL ----------------------------------------------------------------
  var tuval = document.getElementById('gok'), gl = null;
  try { gl = tuval.getContext('webgl2', { alpha: true, antialias: false, depth: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch (e) {}
  window.__hava = guncelle;
  if (!gl) return sabit();
  var bilgi = gl.getExtension('WEBGL_debug_renderer_info');
  if (!window.__deneme && bilgi && /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(bilgi.UNMASKED_RENDERER_WEBGL)))) return sabit();

  var dokunma = 'ontouchstart' in window, ADET = dokunma ? 4000 : 8000;

  var ORTAK = `#version 300 es
  precision highp float; precision highp sampler2D;
  uniform vec3 uGoz; uniform float uEgim, uOran, uZaman; uniform sampler2D uGur;
  const float TAN = 0.46631;
  uniform vec3 uGunes, uKizil, uAyYon, uIs, uIsAy, uR[20]; uniform float uAyEgik, uAlt; /* uAlt: 0 bulutların üstünde, 1 altında; güneş ve ay yalnızca altta görünür */ uniform vec4 uS; uniform float uAyP;
  #define GUNES uGunes
  vec3 yon(vec2 n){ vec3 d = normalize(vec3(n.x*TAN*uOran, n.y*TAN, -1.)); float c=cos(uEgim), s=sin(uEgim); return vec3(d.x, c*d.y - s*d.z, s*d.y + c*d.z); }
  float g2(vec2 x){ vec2 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return textureLod(uGur,(i+f+.5)/256.,0.).x; }
  float f2(vec2 x){ float a=.5,t=0.; for(int i=0;i<5;i++){ t+=a*g2(x); x=mat2(1.6,1.2,-1.2,1.6)*x+7.3; a*=.5; } return t; }
  // kizil: güneşin doğduğu ya da battığı yöne yakınlık
  float kizil(vec3 rd){ return pow(.5+.5*dot(normalize(vec3(rd.x,0.,rd.z)+1e-5), normalize(uKizil)), 9.); }
  vec3 sis(vec3 rd){ return mix(uR[0], uR[1], kizil(rd)*.92); }
  // Ay: evresi o günün tarihinden gelir. uAy.xyz ışığın yönü, uAy.w ay ışığının gücü. Karanlık kısmı gökyüzü rengindedir.
  uniform vec4 uAy;
  float ayGucu = 1.; // sudaki yansımada kısılır
  #define ayYonu() uAyYon
  float leke(vec2 p, vec2 m, vec2 r){ return smoothstep(1.25,.55,length((p-m)/r)); }
  vec3 ay(vec3 rd){
    const float R = .025; vec3 m=ayYonu(), sag=normalize(cross(m,vec3(0.,1.,0.))), ust=cross(sag,m);
    if(dot(rd,m)<.985||uAy.w<0.) return vec3(0.);
    vec2 p=vec2(dot(rd,sag),dot(rd,ust))/R; float a=uAyEgik; p=vec2(cos(a)*p.x-sin(a)*p.y, sin(a)*p.x+cos(a)*p.y);
    float l=length(p); float hale=(exp(-max(l-1.,0.)*2.2)*.22+exp(-max(l-1.,0.)*.55)*.07)*smoothstep(5.6,2.,l)*(.05+.95*uAy.w)*smoothstep(.75,1.5,uAyP);
    if(l>1.03) return vec3(1.,.90,.88)*hale;
    vec3 n=vec3(p,sqrt(max(1.-l*l,0.)));
    vec2 e=p+(vec2(f2(p*4.+11.),f2(p*4.+27.))-.5)*.30;
    float k=leke(e,vec2(-.28,.42),vec2(.33,.29));               // Imbrium
    k=max(k,leke(e,vec2(.20,.36),vec2(.20,.18)));               // Serenitatis
    k=max(k,leke(e,vec2(.40,.12),vec2(.26,.19)));               // Tranquillitatis
    k=max(k,leke(e,vec2(.76,.24),vec2(.10,.13)));               // Crisium
    k=max(k,leke(e,vec2(.66,-.10),vec2(.13,.21))*.85);          // Fecunditatis
    k=max(k,leke(e,vec2(.46,-.24),vec2(.11,.11))*.8);           // Nectaris
    k=max(k,leke(e,vec2(-.62,.14),vec2(.25,.46))*.9);           // Procellarum
    k=max(k,leke(e,vec2(-.22,-.28),vec2(.27,.20))*.85);         // Nubium
    k=max(k,leke(e,vec2(-.56,-.38),vec2(.13,.13))*.9);          // Humorum
    float al=.86+.26*(f2(p*9.+3.)-.5)+.20*(f2(p*24.+5.)-.5); al*=1.-.62*k*(.75+.5*f2(p*7.+50.));
    vec2 ty=p-vec2(-.12,-.68); float tr=length(ty), ta=atan(ty.y,ty.x);  // Tycho ve ışınları
    al+=.16*smoothstep(.10,.02,tr)+.13*smoothstep(.62,.95,g2(vec2(ta*5.+20.,3.)))*exp(-tr*1.9);
    al+=.14*smoothstep(.09,.01,length(p-vec2(-.33,.13)));                // Copernicus
    float isik=smoothstep(-.02,.20,dot(n,uAy.xyz));
    isik=isik*(.80+.20*n.z)+.045*(1.-isik)*smoothstep(.85,1.4,uAyP); // ikinci terim: dünya ışığı, karanlık kısım hafif seçilir
    return vec3(1.,.985,.95)*al*isik*smoothstep(1.02,.95,l)*uAyP + vec3(1.,.90,.88)*hale;
  }
  vec3 yildiz(vec3 rd){ if(uS.y<=0.||ayGucu<.9) return vec3(0.);
    vec2 q=vec2(atan(rd.x,-rd.z),asin(rd.y))*62.; vec3 c=vec3(0.);
    for(int k=0;k<2;k++){ vec2 i=floor(q), f=fract(q)-.5; vec4 r=vec4(g2(i+.5),g2(i+71.5),g2(i+133.5),g2(i+201.5)); r=fract(r*vec4(17.3,23.7,31.1,41.9));
      float v=smoothstep(.80,1.,r.x); float l=length(f-(r.yz-.5)*.7);
      c+=mix(vec3(.75,.85,1.),vec3(1.,.90,.78),r.w)*v*(.30+.9*v*v)*smoothstep(.075,.0,l)*(.75+.25*sin(uZaman*(1.+3.*r.w)+r.y*40.)); q=q*1.63+19.; }
    return c*1.5; }
  // Güneşin parıltısı: diski yutan çekirdek, geniş hale ve ışın kolları. Bulutun ve dağın üstüne de taşar.
  vec3 parilti(vec3 rd, float cekirdek){ if(uS.w*uAlt<=0.) return vec3(0.);
    float gd=dot(rd,GUNES); if(gd<=0.) return vec3(0.); float ua=acos(min(gd,1.))*mix(1.95,1.18,clamp((uOran-.45)/.9,0.,1.));  // dar ekranda küçülür
    vec3 sg=normalize(cross(GUNES,vec3(0.,1.,0.))), us=cross(sg,GUNES); float fi=atan(dot(rd,us),dot(rd,sg));
    float kol=pow(abs(cos(fi*3.+.35)),46.)*.9 + pow(abs(cos(fi*4.-.5)),90.)*.45 + (g2(vec2(fi*9.+40.,uZaman*.10))-.35)*.22;
    float yuksek=smoothstep(.03,.30,GUNES.y); vec3 sicak=mix(vec3(1.,.66,.34),vec3(1.,.96,.88),yuksek);
    vec3 p=vec3(1.,.985,.95)*exp(-ua*ua/.0021)*7.*cekirdek;
    p+=sicak*(exp(-ua*15.)*1.9 + exp(-ua*5.2)*.62 + exp(-ua*2.1)*.17);
    p+=sicak*max(kol,0.)*(exp(-ua*10.)*1.25)*smoothstep(.02,.07,ua);
    return p*uS.w*uAlt; }
  // bulut tavanı, ufuktaki ışık bandı
  vec3 gokyuzu(vec3 ro, vec3 rd){
    float y = max(rd.y, 0.);
    vec3 h = sis(rd); float kz = kizil(rd);
    vec3 acik = mix(h, mix(uR[2],uR[3],kz), smoothstep(0.,.13,y));
    acik = mix(acik, mix(uR[4],uR[5],kz), smoothstep(.07,.34,y));
    acik = mix(acik, uR[6], smoothstep(.26,.72,y));
    acik += uR[7]*kz*exp(-y*13.);
    acik += yildiz(rd)*uS.y*smoothstep(.02,.22,y);
    if(uAlt>0.) acik += ay(rd)*(1.-acik*.55)*ayGucu*uAlt;
    if (rd.y < .004) return acik + parilti(rd,1.);
    float t = max(1.95-ro.y,.12)/rd.y; vec2 q = ro.xz + rd.xz*t; q.y -= uZaman*.012;
    vec2 w = q*.80; w += .50*(vec2(f2(q*.6+3.), f2(q*.6+17.))-.5);
    float n = f2(w)*.86 + f2(w*4.3+9.)*.14, n2 = f2(w + vec2(-.13,-.24))*.86 + .07;
    float ac = .135*smoothstep(1.35,.45,length(vec2(rd.x/.20, (rd.y-.48)/.13))); // imzanın arkasında mavi açıklık
    ac = max(ac, .10*smoothstep(.17,.05,distance(rd,ayYonu())));    // ay ve güneş çoğu zaman açıkta kalsın, ince bulut geçebilsin
    ac = max(ac, .09*uS.w*smoothstep(.20,.05,distance(rd,GUNES)));
    float d = smoothstep(.485+ac,.600+ac,n), isik = clamp((n-n2)*3.4+.62,0.,1.);
    float yakin = clamp(kz*.85 + exp(-y*5.)*.30, 0., 1.);
    vec3 sicak = mix(uR[8],uR[9],yakin), golge = mix(uR[10],uR[11],yakin);
    vec3 b = mix(golge, sicak, isik*(1.-.35*smoothstep(.58,.80,n)));
    float ayy = max(dot(rd,ayYonu()),0.); b += vec3(.62,.70,.95)*(pow(ayy,40.)*.55+pow(ayy,6.)*.05)*uAlt*max(uAy.w,0.)*smoothstep(.9,1.5,uAyP)*(1.-.6*smoothstep(.55,.75,n));
    vec3 c = mix(acik, b, d*.96);
    return mix(c, h, 1.-exp(-t*t*.0013 - t*.005)) + parilti(rd,1.)*(1.-.30*d);
  }
  vec3 ton(vec3 c){ c = c*1.12/(1.+c*.30); c = pow(clamp(c,0.,1.), vec3(1./2.2)); c = mix(c, c*c*(3.-2.*c), .34); return clamp(mix(vec3(dot(c,vec3(.3,.59,.11))), c, 1.05),0.,1.); }
  `;
  var TAM = `#version 300 es
  out vec2 v; void main(){ v = vec2((gl_VertexID<<1)&2, gl_VertexID&2)*2.-1.; gl_Position = vec4(v,0.,1.); }`;

  // Bugünkü ana sayfadaki bulutların aynısı; tek fark, her parçanın hep kameraya dönük durması.
  var BULUT_V = `#version 300 es
  precision highp float; layout(location=0) in vec4 a; uniform mat4 uP; uniform vec3 uGoz; uniform float uEgim,uKay,uDz; out vec2 u;
  void main(){ vec2 k = vec2(gl_VertexID&1, gl_VertexID>>1); u = k; k = (k-.5)*64.; float c=cos(a.w), s=sin(a.w); k = vec2(c*k.x-s*k.y, s*k.x+c*k.y);
    vec3 q = a.xyz + vec3(0.,0.,uDz) - uGoz; c=cos(uEgim); s=sin(uEgim); q = vec3(q.x, c*q.y+s*q.z, -s*q.y+c*q.z); q.xy += k;
    gl_Position = uP*vec4(q,1.); gl_Position.y -= uKay*gl_Position.w; }`;
  var BULUT_F = `#version 300 es
  precision highp float; uniform sampler2D uB; uniform vec3 uTint; uniform float uGuc; in vec2 u; out vec4 o;
  void main(){ float d = gl_FragCoord.z/gl_FragCoord.w; vec4 c = texture(uB,u); c.a *= pow(gl_FragCoord.z,20.)*uGuc;
    c.rgb = mix(c.rgb, vec3(.2706,.5176,.7059), smoothstep(-100.,3000.,d)); c.rgb *= uTint; o = c; }`;

  // Bulutun içi: kameranın önünde gerçek hacim, ışın yürütme ile.
  var HACIM_F = ORTAK + `in vec2 v; out vec4 o; uniform float uKay,uGuc;
  float g3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); vec2 r=textureLod(uGur,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.,0.).yx; return mix(r.x,r.y,f.z); }
  float yog(vec3 q){ float k = smoothstep(-6.,-40.,q.y)*smoothstep(-152.,-85.,q.y); if(k<=0.) return 0.;
    vec3 w=q*.021; float n = g3(w)*.55 + g3(w*2.3+4.)*.28 + g3(w*5.1+9.)*.14 + g3(w*11.+2.)*.06;
    return clamp((n-mix(.80,.455,k))*5.,0.,1.); }
  void main(){ vec3 rd = yon(v+vec2(0.,uKay)); vec3 ro=uGoz; float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    float gec=1.; vec3 top=vec3(0.); float t0=1.;
    for(int i=0;i<22;i++){ float a=(float(i)+j)/22.; float t=2.+300.*a*a; float dt=t-t0; t0=t; vec3 q=ro+rd*t; float d=yog(q);
      if(d>.003){ float s=yog(q+vec3(-5.,13.,-8.)); float y=smoothstep(-135.,-15.,q.y);
        vec3 c=mix(uR[14],mix(uR[15],uR[19],smoothstep(-95.,-45.,q.y)),y*.70+.30*exp(-s*1.8)); c*=mix(.86,1.05,exp(-s*1.5)); c=mix(c,mix(uR[16],vec3(.66,.84,.97)*uR[19],smoothstep(-105.,-40.,q.y)),smoothstep(60.,300.,t)*.45);
        float al=1.-exp(-d*dt*.060); top+=gec*al*c; gec*=1.-al; if(gec<.01)break; } }
    o = vec4(top,1.-gec)*uGuc; }`;
  var KOPYA_F = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D uB; uniform vec2 uT;
  void main(){ vec2 u=v*.5+.5; o = texture(uB,u)*.25 + (texture(uB,u+vec2(uT.x,0.))+texture(uB,u-vec2(uT.x,0.))+texture(uB,u+vec2(0.,uT.y))+texture(uB,u-vec2(0.,uT.y)))*.125
    + (texture(uB,u+uT)+texture(uB,u-uT)+texture(uB,u+vec2(uT.x,-uT.y))+texture(uB,u+vec2(-uT.x,uT.y)))*.0625; }`;

  // Gökyüzü + deniz
  var ZEMIN_F = ORTAK + `in vec2 v; out vec4 o; uniform float uAyna,uAlfa; uniform sampler2D uYansi,uSu;
  void main(){ vec3 rd=yon(v), ro=uGoz;
    if(uAyna>.5){ ayGucu=.45; rd.y=-rd.y; o=vec4(gokyuzu(ro,normalize(vec3(rd.x,abs(rd.y),rd.z))),1.); o.rgb=sqrt(o.rgb*.5); return; }
    vec3 c;
    if(rd.y>-.0008){ c=gokyuzu(ro,rd); }
    else { float t=-ro.y/rd.y; vec2 q=ro.xz+rd.xz*t; float yak=exp(-t*.55);
      vec2 a=q*9.+uZaman*vec2(.10,.16), b=q*23.-uZaman*vec2(.22,-.13), e=q*70.+uZaman*vec2(.5,.3);
      vec2 n = (vec2(f2(a),f2(a+31.))-.5)*.10 + (vec2(g2(b),g2(b+11.))-.5)*.10*yak + (vec2(g2(e),g2(e+5.))-.5)*.12*exp(-t*2.2);
      float ruz = .55+.9*f2(q*.8+uZaman*.01); n*=ruz;
      vec3 N=normalize(vec3(n.x,1.,n.y)); float F=.02+.98*pow(1.-clamp(dot(-rd,N),0.,1.),5.); F=min(F,.78);
      vec2 u=v*.5+.5+vec2(n.x*.35,n.y*.9)*(.25+.75*yak)*vec2(.6,1.); vec3 R=textureLod(uYansi,clamp(u,.002,.998),0.).rgb; R*=R*2.;
      vec2 m=vec2((q.x+10.)/20.,(q.y+16.)/20.); float s=(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.)?texture(uSu,m).r:1.;
      vec3 dip=mix(uR[12],uR[13],smoothstep(.5,1.,s)); 
      c=mix(dip,R,F);
      vec3 A=ayYonu(), H=normalize(A-rd); float ay2=pow(max(dot(N,H),0.),700.)*1.1+pow(max(dot(normalize(vec3(n.x*2.4,1.,n.y*2.4)),H),0.),130.)*.16;
      c+=mix(vec3(.80,.88,1.),vec3(1.,.90,.86),smoothstep(0.,.2,uR[0].r))*ay2*max(uAy.w,0.)*smoothstep(.9,1.5,uAyP);
      if(uS.w>0.){ vec3 G=normalize(GUNES-rd); float gs=pow(max(dot(N,G),0.),420.)*3.2+pow(max(dot(normalize(vec3(n.x*2.4,1.,n.y*2.4)),G),0.),90.)*.42; c+=mix(vec3(1.,.66,.36),vec3(1.,.95,.86),smoothstep(.02,.35,GUNES.y))*gs*uS.w; }
      c=mix(c,sis(rd),1.-exp(-t*t*.0012-t*.004)); }
    o=vec4(c,1.)*1.; o.rgb=ton(o.rgb); o*=uAlfa; }`;

  var ARAZI_V = `#version 300 es
  precision highp float; layout(location=0) in vec3 a; uniform mat4 uP; uniform vec3 uGoz; uniform float uEgim,uAyna; out vec3 w;
  void main(){ w=a; vec3 q=a; if(uAyna>.5) q.y=-q.y; q-=uGoz; float c=cos(uEgim), s=sin(uEgim); gl_Position=uP*vec4(q.x, c*q.y+s*q.z, -s*q.y+c*q.z, 1.); }`;
  var ARAZI_F = ORTAK + `in vec3 w; out vec4 o; uniform sampler2D uRenk,uSu,uIsik; uniform float uAyna,uAlfa;
  void main(){ vec2 m=vec2((w.x+10.)/20.,(w.z+16.)/20.); float s=texture(uSu,m).r; float k=smoothstep(.60,.44,s); if(k<.02||w.y<-.02) discard;
    vec3 c=pow(texture(uRenk,m).rgb,vec3(2.2))*.8; vec4 L=texture(uIsik,m); vec3 d=w-uGoz; float t=length(d); vec3 rd=d/t; float y=exp(-t*.5);
    c=max(mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.45),0.); if(uAyna<.5) c*=1.+ (f2(w.xz*60.)-.5)*.9*y + (f2(w.xz*210.)-.5)*.9*y*y;
    float g=smoothstep(.36,.60,f2(w.xz*.42+uZaman*vec2(.003,.006)+40.));   // bulut gölgeleri
    vec3 isik=uR[17] + uR[18]*dot(L.rgb*2.6,uIs)*mix(.62,1.08,g) + vec3(.15,.19,.33)*dot(L.rgb,uIsAy)*2.6*max(uAy.w,0.)*uS.y;
    c*=isik; c=c*1.05/(1.+c*.30);
    c+=vec3(1.,.60,.25)*L.a*L.a*2.6*uS.z*(.85+.15*sin(uZaman*1.3+w.x*90.));
    vec3 h=sis(rd); float yuk=exp(-max(w.y,0.)*.9);
    c=mix(c,h,1.-exp(-t*.0075*(.45+.55*yuk)-t*t*.0009));
    float ps=smoothstep(2.4,5.2,t)*exp(-max(w.y,0.)*15.)*uS.x; c=mix(c,mix(h,uR[8],.3),ps*.62);   // şafakta kıyıya çöken sis
    float tav=smoothstep(1.20,1.80,w.y+(f2(w.xz*1.3+uZaman*.01)-.5)*.9); c=mix(c,mix(mix(uR[10],uR[8],.7),h,.4),tav*.62);
    if(uAyna>.5){ o=vec4(sqrt(c*.5),k); return; }
    c+=parilti(rd,0.)*.26*smoothstep(.12,.24,GUNES.y);
    o=vec4(ton(c)*uAlfa,uAlfa)*k; }`;

  function prog(a, b) {
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }
    var q = gl.createProgram(), A = sh(gl.VERTEX_SHADER, a), B = sh(gl.FRAGMENT_SHADER, b), u = {};
    gl.attachShader(q, A); gl.attachShader(q, B); gl.linkProgram(q);
    if (!gl.getProgramParameter(q, gl.LINK_STATUS)) throw new Error((gl.getShaderInfoLog(A) || '') + (gl.getShaderInfoLog(B) || '') + gl.getProgramInfoLog(q));
    for (var i = 0, n = gl.getProgramParameter(q, gl.ACTIVE_UNIFORMS); i < n; i++) { var ad = gl.getActiveUniform(q, i).name; u[ad] = gl.getUniformLocation(q, ad); }
    return { q: q, u: u };
  }
  function doku(src, o) {
    var t = gl.createTexture(); o = o || {}; gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!o.ters);
    if (src.data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, src.w, src.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src.data);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    var s = o.tekrar ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, s); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, s);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (o.mip) gl.generateMipmap(gl.TEXTURE_2D);
    var an = o.mip && gl.getExtension('EXT_texture_filter_anisotropic'); if (an && o.keskin) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  }
  function hedefYap(derin) { return { f: gl.createFramebuffer(), t: gl.createTexture(), d: derin ? gl.createRenderbuffer() : null, w: 0, h: 0 }; }
  function boyutla(h, w, y) {
    if (h.w === w && h.h === y) return; h.w = w; h.h = y;
    gl.bindTexture(gl.TEXTURE_2D, h.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, y, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, h.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, h.t, 0);
    if (h.d) { gl.bindRenderbuffer(gl.RENDERBUFFER, h.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, y); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, h.d); }
  }
  function resim(ad) { return new Promise(function (ok, no) { var r = new Image(); r.decoding = 'async'; r.onload = function () { (r.decode ? r.decode().catch(function () {}) : Promise.resolve()).then(function () { ok(r); }); }; r.onerror = no; r.src = KOK + ad; }); }

  var P = {}, T = {}, bosVao, bulutVao, araziVao, araziN = 0, yanki, hacim, yerHazir = false;

  function kurBulut(r) {
    P.bulut = prog(BULUT_V, BULUT_F); P.hacim = prog(TAM, HACIM_F); P.kopya = prog(TAM, KOPYA_F);
    T.bulut = doku(r, { ters: true, mip: true });
    var N = 256, a = new Uint8Array(N * N * 4), i, x, y;
    for (i = 0; i < N * N; i++) a[i * 4] = Math.random() * 256;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) a[(y * N + x) * 4 + 1] = a[(((y - 17 + N) % N) * N + (x - 37 + N) % N) * 4], a[(y * N + x) * 4 + 3] = 255;
    // y kanalı = x kanalının bir z dilimi ötesi
    T.gur = doku({ data: a, w: N, h: N }, { tekrar: true });
    var k = new Float32Array(ADET * 4);
    for (i = 0; i < ADET; i++) { k[i * 4] = Math.random() * 1000 - 500; k[i * 4 + 1] = -(Math.floor(Math.random() * 75) + 15); k[i * 4 + 2] = i * 8000 / ADET; k[i * 4 + 3] = Math.random() * Math.PI; }
    bosVao = gl.createVertexArray(); bulutVao = gl.createVertexArray(); gl.bindVertexArray(bulutVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, k, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 1); gl.bindVertexArray(null);
    yanki = hedefYap(true); hacim = hedefYap(false);
  }
  function kurYer(renk, su, yuk, isikR) {
    // Dört gri kare (sabah, öğle, akşam ışığı, kıyı ışıkları) tek dokunun dört kanalına toplanır.
    var tek = doku(isikR), n0 = isikR.width / 2; P.topla = prog(TAM, `#version 300 es
      precision highp float; in vec2 v; out vec4 o; uniform sampler2D uB; void main(){ vec2 u=(v*.5+.5)*.5; o=vec4(texture(uB,u).r,texture(uB,u+vec2(.5,0.)).r,texture(uB,u+vec2(0.,.5)).r,texture(uB,u+.5).r); }`);
    var ih = hedefYap(false); boyutla(ih, n0, n0); gl.bindFramebuffer(gl.FRAMEBUFFER, ih.f); gl.viewport(0, 0, n0, n0); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); kullan(P.topla, { uB: tek }); tam(); gl.enable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteTexture(tek); T.isik = ih.t; gl.bindTexture(gl.TEXTURE_2D, T.isik); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    P.zemin = prog(TAM, ZEMIN_F); P.arazi = prog(ARAZI_V, ARAZI_F);
    T.renk = doku(renk, { mip: true, keskin: true }); T.su = doku(su, { mip: true });
    // Dosya: en, boy (uint16), x ve z eksenleri (float32), yükseklikler (uint16). Izgara ortadaki ikiz tepede sık, kenarlarda seyrek.
    var bas = new Uint16Array(yuk, 0, 2), A = bas[0], B = bas[1], ex = new Float32Array(yuk, 4, A), ez = new Float32Array(yuk, 4 + A * 4, B), h = new Uint16Array(yuk, 4 + (A + B) * 4, A * B);
    var v = new Float32Array(A * B * 3), ix = new Uint32Array((A - 1) * (B - 1) * 6), i, j, n = 0;
    for (j = 0; j < B; j++) for (i = 0; i < A; i++) { var o = j * A + i; v[o * 3] = ex[i]; v[o * 3 + 1] = (h[o] / 65535 * 2.6 - .1) * .62; v[o * 3 + 2] = ez[j]; }
    for (j = B - 2; j >= 0; j--) for (i = 0; i < A - 1; i++) { // yakından uzağa: gereksiz boyama azalır
      var q = j * A + i; if (Math.max(h[q], h[q + 1], h[q + A], h[q + A + 1]) < 2250) continue;
      ix[n++] = q; ix[n++] = q + A; ix[n++] = q + 1; ix[n++] = q + 1; ix[n++] = q + A; ix[n++] = q + A + 1; }
    araziN = n; araziVao = gl.createVertexArray(); gl.bindVertexArray(araziVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix.subarray(0, n), gl.STATIC_DRAW); gl.bindVertexArray(null);
    yerHazir = true;
  }

  function izdusum(oran, y, u) { var f = 1 / 0.46631, m = new Float32Array(16); m[0] = f / oran; m[5] = f; m[10] = (u + y) / (y - u); m[11] = -1; m[14] = 2 * u * y / (y - u); return m; }
  function kullan(q, o) {
    gl.useProgram(q.q); var birim = 0;
    for (var k in o) { var l = q.u[k], d = o[k]; if (!l) continue;
      if (d instanceof WebGLTexture) { gl.activeTexture(gl.TEXTURE0 + birim); gl.bindTexture(gl.TEXTURE_2D, d); gl.uniform1i(l, birim++); }
      else if (typeof d === 'number') gl.uniform1f(l, d); else if (d.length === 16) gl.uniformMatrix4fv(l, false, d); else if (d.length === 4) gl.uniform4fv(l, d); else if (d.length === 2) gl.uniform2fv(l, d); else gl.uniform3fv(l, d); }
  }
  function tam() { gl.bindVertexArray(bosVao); gl.drawArrays(gl.TRIANGLES, 0, 3); }

  var olcek = 1, G = 0, Y = 0, fareX = 0, fareY = 0, kx = 0, ky = 0;
  addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; fareX = e.clientX / innerWidth * 2 - 1; fareY = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  function boyut(q) {
    // Çözünürlük yalnızca sisin içindeyken değişir, göz fark etmez: bulutlar 1x, yeryüzü daha keskin.
    var d = (q < 0.42 ? Math.min(devicePixelRatio, 1) : Math.min(devicePixelRatio, 1.6)) * olcek;
    var g = Math.round(sahne.clientWidth * d), y = Math.round(sahne.clientHeight * d);
    if (g !== G || y !== Y) { G = tuval.width = g; Y = tuval.height = y; }
  }

  function ciz(q, sn) {
    boyut(q); var hv = guncelle();
    var oran = G / Y;
    var kay = 0.28 * (1 - gec(0, 0.26, q));
    var by = ara(26, -72, gec(0.0, 0.46, q)) - 130 * gec(0.38, 0.66, q);
    var egim = -0.08 - 0.40 * gec(0.05, 0.42, q) + 0.565 * gec(0.50, 0.97, q);
    var bgoz = [kx * 120, by - ky * 8 * (1 - gec(0, .3, q)), 8000 - (sn * 30) % 8000];
    var hgoz = [bgoz[0], bgoz[1], -sn * 30 - q * 260];
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, G, Y); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST);

    var yer = yerHazir ? gec(0.10, 0.24, q) : 0;
    if (yer > 0) {
      var in_ = gec(0.30, 1.0, q), alt = ara(2.7, 0.20, 1 - Math.pow(1 - in_, 1.7));
      var goz = [kx * 0.10 + 0.05 * Math.sin(sn * 0.05), alt + 0.004 * Math.sin(sn * 0.21), ara(3.9, 0.7, gec(0.28, 1, q)) - 0.10 * Math.sin(sn * 0.031)];
      var gc = gokCisimleri(oran);
      var iz = izdusum(oran, 0.03, 60), o = { uP: iz, uGoz: goz, uEgim: egim, uOran: oran, uZaman: sn, uGur: T.gur, uRenk: T.renk, uSu: T.su, uAyna: 1, uAlfa: 1, uGunes: gc.gunes, uKizil: gc.kizil, uAyYon: gc.ayYon, uAyEgik: gc.ayEgik, uAlt: gec(0.43, 0.56, q), uIsAy: gc.isAy, uIs: hv.uIs, 'uR[0]': hv.uR, uS: hv.uS, uAyP: hv.ayParlak, uIsik: T.isik, uYansi: T.gur, uAy: gc.ay };
      boyutla(yanki, Math.round(G / 2), Math.round(Y / 2));
      gl.bindFramebuffer(gl.FRAMEBUFFER, yanki.f); gl.viewport(0, 0, yanki.w, yanki.h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND); kullan(P.zemin, o); tam();
      gl.enable(gl.DEPTH_TEST); kullan(P.arazi, o); gl.bindVertexArray(araziVao); gl.drawElements(gl.TRIANGLES, araziN, gl.UNSIGNED_INT, 0); gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, G, Y);
      o.uAyna = 0; o.uAlfa = yer; o.uYansi = yanki.t;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      kullan(P.zemin, o); tam();
      gl.enable(gl.DEPTH_TEST); kullan(P.arazi, o); gl.bindVertexArray(araziVao); gl.drawElements(gl.TRIANGLES, araziN, gl.UNSIGNED_INT, 0); gl.disable(gl.DEPTH_TEST);
    }
    var bg = 1 - gec(0.30, 0.44, q);
    if (bg > 0) {
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      var b = { uP: izdusum(oran, 1, 3000), uGoz: bgoz, uEgim: egim, uKay: kay, uB: T.bulut, uTint: hv.uR.subarray(57, 60), uGuc: bg };
      gl.bindVertexArray(bulutVao);
      b.uDz = -8000; kullan(P.bulut, b); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ADET);
      b.uDz = 0; kullan(P.bulut, b); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ADET);
    }
    var hg = gec(0.06, 0.24, q) * (1 - gec(0.54, 0.68, q));
    if (hg > 0) {
      var s = Math.min(1, 520 / Math.max(G, Y));
      boyutla(hacim, Math.round(G * s), Math.round(Y * s));
      gl.bindFramebuffer(gl.FRAMEBUFFER, hacim.f); gl.viewport(0, 0, hacim.w, hacim.h); gl.disable(gl.BLEND);
      kullan(P.hacim, { uGoz: hgoz, uEgim: egim, uOran: oran, uZaman: sn, uGur: T.gur, uKay: kay, uGuc: hg, 'uR[0]': hv.uR }); tam();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, G, Y); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      kullan(P.kopya, { uB: hacim.t, uT: [1 / hacim.w, 1 / hacim.h] }); tam();
    }
  }

  var once = 0, sn = 0, yavas = 0, durdu = false;
  function kare(t) {
    if (durdu) return;
    var dt = once ? Math.min(0.1, (t - once) / 1000) : 0.016; once = t; sn += dt * (azHareket ? 0.35 : 1); // az hareket: kendiliğinden akış yavaşlar, kaydırmayla iniş kalır
    // Kare hızından bağımsız yumuşatma: tekerlek adımları eriyip tek bir harekete dönüşür.
    p += (hedef - p) * (1 - Math.exp(-dt * 5.2)); if (Math.abs(hedef - p) < 0.00002) p = hedef;
    if (!azHareket) kx += (fareX - kx) * (1 - Math.exp(-dt * 0.8)); if (!azHareket) ky += (fareY - ky) * (1 - Math.exp(-dt * 0.8));
    // Cihaz zorlanıyorsa çözünürlüğü kademeli düşür.
    if (document.visibilityState === 'visible') { yavas += ((dt > 0.024 ? 1 : 0) - yavas) * (dt > 0.05 ? 0.12 : 0.03); if (yavas > 0.6 && olcek > 0.4) { olcek *= dt > 0.05 ? 0.7 : 0.82; yavas = 0; } }
    ciz(p, sn); dom(p);
    html.classList.add('cloud-flight');
    requestAnimationFrame(kare);
  }
  tuval.addEventListener('webglcontextlost', function () { durdu = true; sabit(); });

  var yerSoz = Promise.all([resim('yer.webp'), resim('su.webp'), fetch(KOK + 'yukseklik.bin').then(function (r) { if (!r.ok) throw r.status; return r.arrayBuffer(); }), resim('isik.webp')]);
  resim('cloud.png').then(function (r) {
    kurBulut(r);
    if (window.__deneme) window.__deneme({ evre: ayEvresi, gunes: gunes, ayYeri: ayYeri, duraklar: duraklar, sahne: sahneKur, hava: guncelle, konum: konum, ciz: ciz, dom: dom, yer: yerSoz.then(function (a) { kurYer(a[0], a[1], a[2], a[3]); }) });
    else { requestAnimationFrame(kare); yerSoz.then(function (a) { kurYer(a[0], a[1], a[2], a[3]); }).catch(function (e) { console.warn('Yeryüzü yüklenemedi', e); }); }
  }).catch(function (e) { console.warn('Bulutlar başlatılamadı', e); sabit(); });
})();
