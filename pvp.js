// PVP runtime forked from game.js.
// PVP has no story, no level packs, no tutorial; cards come from the
// 8545 API state loaded by pvp.html (window.tt3kPvpState / window.tt3kAuth).
function isMobile(){ return (typeof window !== 'undefined') && (window.matchMedia ? (window.matchMedia('(max-width: 768px)').matches || window.matchMedia('(pointer: coarse)').matches) : (window.innerWidth < 768)); }
const MOBILE = isMobile();
const W = MOBILE ? 720 : 1000;
const H = MOBILE ? 1280 : 760;
const CELL_W = MOBILE ? 150 : 100;
const CELL_H = MOBILE ? 200 : 133;
const GAP = MOBILE ? 12 : 10;
const BOARD_X = (W - (3*CELL_W + 2*GAP)) / 2;
const BOARD_Y = MOBILE ? 326 : 168;
const HAND_W = 100, HAND_H = 133;
const FONT = '"Microsoft YaHei","SimHei","PingFang SC",sans-serif';
const MASTER_VOLUME_KEY = 'tt3k_master_volume';
let masterVolume = (()=>{
  try {
    const saved = Number(localStorage.getItem(MASTER_VOLUME_KEY));
    return Number.isFinite(saved) ? Math.max(0, Math.min(1, saved)) : 0.5;
  } catch(e) { return 0.5; }
})();
let volumeBeforeMute = masterVolume > 0 ? masterVolume : 0.5;
function applyMasterVolume(scene){
  if (scene && scene.sound) scene.sound.volume = masterVolume;
}
function setMasterVolume(scene, value){
  masterVolume = Math.max(0, Math.min(1, Number(value) || 0));
  if (masterVolume > 0) volumeBeforeMute = masterVolume;
  try { localStorage.setItem(MASTER_VOLUME_KEY, String(masterVolume)); } catch(e){}
  applyMasterVolume(scene);
}
function toggleMute(scene){
  if (masterVolume > 0) {
    volumeBeforeMute = masterVolume;
    setMasterVolume(scene, 0);
  } else {
    setMasterVolume(scene, volumeBeforeMute > 0 ? volumeBeforeMute : 0.5);
  }
}

const CHAR_FILE = {
  '刘备':'liubei','关羽':'guanyu','张飞':'zhangfei','赵云':'zhaoyun','诸葛亮':'zhugeliang',
  '曹操':'caocao','曹仁':'caoren','袁术':'yuanshu','袁绍':'yuanshao','黄忠':'huangzhong',
  '魏延':'weiyan','庞统':'pangtong','廖化':'liaohua','周仓':'zhoucang','孙坚':'sunjian',
  '文丑':'wenchou','颜良':'yanliang','蔡瑁':'caimao','司马徽':'simawei','司马微':'simawei','于禁':'yujing',
  '张辽':'zhangliao','徐晃':'xuhuang','雷薄':'leibo','周瑜':'zhouyu','姜维':'jiangwei',
  '孙权':'sunquan','法正':'fazheng','糜芳':'mifang','路招':'luzhao','兵士':'bingshi',
  '刀斧手':'daofushou','山贼':'shanzei','步兵':'bubing','水军':'shuijun','骑兵':'qibing',
  '陈纪':'chenji','陈兰':'chenlan','韩暹':'hanxian','纪灵':'jiling','张勋':'zhangxun',
  '李典':'lidian','夏侯惇':'xiahoudun','夏侯渊':'xiahouyuan',
  '盗贼':'daozei','弓手':'gongshou','护卫':'huwei',
  '典韦':'dianwei','孔秀':'kongxiu','刘璋':'liuzhang','马超':'machao','马岱':'madai',
  '司马师':'simashi','司马懿':'simayi','司马昭':'simazhao','许褚':'xuchu',
  '严颜':'yanyan','张任':'zhangren',
  '关平':'guanping','关兴':'guanxing','马良':'maliang','马谡':'masu',
  '曹洪':'caohong','程普':'chengpu','董衡':'dongheng','巩志':'gongzhi','韩当':'handang',
  '韩玄':'hanxuan','黄盖':'huanggai','蒋钦':'jiangqin','金旋':'jinxuan','凌统':'lingtong',
  '刘度':'liudu','刘循':'liuxun','鲁肃':'lusu','陆逊':'luxun','吕蒙':'lvmeng','庞德':'pangde',
  '夏侯杰':'xiahoujie','邢道荣':'xingdaorong','徐庶':'xushu','张苞':'zhangbao',
  '张郃':'zhanghe','张允':'zhangyun','赵范':'zhaofan','周泰':'zhoutai','诸葛瞻':'zhugezhan',
   '乐进':'lejin','冯习':'fengxi','卞喜':'bianxi','吕常':'lvchang','吴班':'wuban',
   '孙乾':'sunqian','孟坦':'mengtan','张南':'zhangnan','张武':'zhangwu','徐盛':'xusheng',
   '朱灵':'zhuling','朱然':'zhuran','满宠':'manchong','潘璋':'panzhang','王平':'wangping',
   '王植':'wangzhi','王甫':'wangfu','甘宁':'ganning','秦琪':'qinqi','简雍':'jianyong',
   '糜竺':'mizhu','董承':'dongcheng','董超':'dongchao','蒯越':'kuaiyue','陈孙':'chensun',
   '陈应':'chenying','韩福':'hanfu',
  '冷苞':'lengbao','弩手':'nushou','杨怀':'yanghuai'
};



const CHAR_ATLAS_CELL = 128;
const CHAR_ATLAS_CELLS = {'bianxi':{x:0,y:0},'bingshi':{x:128,y:0},'bubing':{x:256,y:0},'caimao':{x:384,y:0},'caocao':{x:512,y:0},'caohong':{x:640,y:0},'caoren':{x:768,y:0},'chengpu':{x:896,y:0},'chenji':{x:1024,y:0},'chenlan':{x:1152,y:0},'chensun':{x:1280,y:0},'chenying':{x:1408,y:0},'daofushou':{x:0,y:128},'daozei':{x:128,y:128},'dianwei':{x:256,y:128},'dongchao':{x:384,y:128},'dongcheng':{x:512,y:128},'dongheng':{x:640,y:128},'fazheng':{x:768,y:128},'fengxi':{x:896,y:128},'ganning':{x:1024,y:128},'gongshou':{x:1152,y:128},'gongzhi':{x:1280,y:128},'guanping':{x:1408,y:128},'guanxing':{x:0,y:256},'guanyu':{x:128,y:256},'handang':{x:256,y:256},'hanfu':{x:384,y:256},'hanxian':{x:512,y:256},'hanxuan':{x:640,y:256},'huanggai':{x:768,y:256},'huangzhong':{x:896,y:256},'huwei':{x:1024,y:256},'jiangqin':{x:1152,y:256},'jiangwei':{x:1280,y:256},'jianyong':{x:1408,y:256},'jiling':{x:0,y:384},'jinxuan':{x:128,y:384},'kongxiu':{x:256,y:384},'kuaiyue':{x:384,y:384},'leibo':{x:512,y:384},'lejin':{x:640,y:384},'lengbao':{x:768,y:384},'liaohua':{x:896,y:384},'lidian':{x:1024,y:384},'lingtong':{x:1152,y:384},'liubei':{x:1280,y:384},'liudu':{x:1408,y:384},'liuxun':{x:0,y:512},'liuzhang':{x:128,y:512},'lusu':{x:256,y:512},'luxun':{x:384,y:512},'luzhao':{x:512,y:512},'lvchang':{x:640,y:512},'lvmeng':{x:768,y:512},'machao':{x:896,y:512},'madai':{x:1024,y:512},'maliang':{x:1152,y:512},'manchong':{x:1280,y:512},'masu':{x:1408,y:512},'mengtan':{x:0,y:640},'mifang':{x:128,y:640},'mizhu':{x:256,y:640},'nushou':{x:384,y:640},'pangde':{x:512,y:640},'pangtong':{x:640,y:640},'panzhang':{x:768,y:640},'qibing':{x:896,y:640},'qinqi':{x:1024,y:640},'shanzei':{x:1152,y:640},'shuijun':{x:1280,y:640},'simashi':{x:1408,y:640},'simawei':{x:0,y:768},'simayi':{x:128,y:768},'simazhao':{x:256,y:768},'sunjian':{x:384,y:768},'sunqian':{x:512,y:768},'sunquan':{x:640,y:768},'wangfu':{x:768,y:768},'wangping':{x:896,y:768},'wangzhi':{x:1024,y:768},'weiyan':{x:1152,y:768},'wenchou':{x:1280,y:768},'wuban':{x:1408,y:768},'xiahoudun':{x:0,y:896},'xiahoujie':{x:128,y:896},'xiahouyuan':{x:256,y:896},'xingdaorong':{x:384,y:896},'xuchu':{x:512,y:896},'xuhuang':{x:640,y:896},'xusheng':{x:768,y:896},'xushu':{x:896,y:896},'yanghuai':{x:1024,y:896},'yanliang':{x:1152,y:896},'yanyan':{x:1280,y:896},'yuanshao':{x:1408,y:896},'yuanshu':{x:0,y:1024},'yujing':{x:128,y:1024},'zhangbao':{x:256,y:1024},'zhangfei':{x:384,y:1024},'zhanghe':{x:512,y:1024},'zhangliao':{x:640,y:1024},'zhangnan':{x:768,y:1024},'zhangren':{x:896,y:1024},'zhangwu':{x:1024,y:1024},'zhangxun':{x:1152,y:1024},'zhangyun':{x:1280,y:1024},'zhaofan':{x:1408,y:1024},'zhaoyun':{x:0,y:1152},'zhoucang':{x:128,y:1152},'zhoutai':{x:256,y:1152},'zhouyu':{x:384,y:1152},'zhugeliang':{x:512,y:1152},'zhugezhan':{x:640,y:1152},'zhuling':{x:768,y:1152},'zhuran':{x:896,y:1152}};

const PNYIN_TO_CN = {};
for (const [cn, file] of Object.entries(CHAR_FILE)) {
  if (!PNYIN_TO_CN[file]) PNYIN_TO_CN[file] = cn;
}

const DIRS = [
  { dx:0, dy:-1, side:'top' },
  { dx:-1, dy:0, side:'left' },
  { dx:1, dy:0, side:'right' },
  { dx:0, dy:1, side:'bottom' }
];
const OPP = { top:'bottom', left:'right', right:'left', bottom:'top' };

const LANG_KEY = 'tt3k_lang';
let lang = (()=>{ try { const v = localStorage.getItem(LANG_KEY); return (v==='zh'||v==='en') ? v : null; } catch(e){ return null; } })();
function saveLang(v){ lang = (v==='en'?'en':'zh'); try { localStorage.setItem(LANG_KEY, lang); } catch(e){} refreshWalletHuds(); }
function isEnglish(){ return lang === 'en'; }
function uiText(zh, en){ return isEnglish() ? en : zh; }

// Wallet / gas HUD (shown when pvp.html supplies window.tt3kAuth)
const WALLET_HUD_REFRESH = [];
function refreshWalletHuds(){ for (const fn of WALLET_HUD_REFRESH) { try { fn(); } catch(e){} } }
function getAuthInfo(){
  try { return (typeof window !== 'undefined' && window.tt3kAuth) ? window.tt3kAuth : null; }
  catch(e){ return null; }
}
const LOW_GAS_THRESHOLD_WEI = 1000000000000000n; // 0.001 ETH
function formatLowGasEth(wei){
  try {
    const whole = wei / 1000000000000000000n;
    const frac = (wei % 1000000000000000000n).toString().padStart(18, '0').slice(0, 6);
    const trimmed = frac.replace(/0+$/, '');
    const outFrac = trimmed.length >= 4 ? trimmed : frac.slice(0, 4);
    return whole.toString() + '.' + outFrac;
  } catch(e){ return '0.0000'; }
}
async function fetchEthBalance(address, rpcUrl, rpcProvider){
  if (!address) return null;
  if (rpcProvider && typeof rpcProvider.send === 'function') {
    try {
      const res = await rpcProvider.send({ method:'eth_getBalance', params:[address, 'latest'] });
      const raw = res && res.result !== undefined ? res.result : res;
      if (raw !== undefined && raw !== null) return BigInt(raw);
    } catch(e){}
  }
  if (!rpcUrl) return null;
  try {
    const resp = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc:'2.0', id:1, method:'eth_getBalance', params:[address, 'latest'] })
    });
    if (!resp.ok) return null;
    const json = await resp.json();
    return json && json.result !== undefined && json.result !== null ? BigInt(json.result) : null;
  } catch(e){ return null; }
}
function ensureWalletFloatStyle(){
  const id = 'tt3kWalletFloatStyle';
  if (document.getElementById(id)) return;
  const st = document.createElement('style');
  st.id = id;
  st.textContent = [
    '.tt3k-wallet-float{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:10002;width:min(320px,calc(100vw - 24px));box-sizing:border-box;padding:12px 14px;border:1px solid #667766;border-radius:6px;background:rgba(4,9,6,.94);color:#d6ddd6;font:13px/1.5 system-ui,-apple-system,"Segoe UI","Microsoft YaHei",sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.65);word-break:break-all;pointer-events:auto;}',
    '.tt3k-wallet-float[hidden]{display:none;}',
    '.tt3k-wallet-float .tt3k-wallet-line{margin:1px 0;}',
    '.tt3k-wallet-float .tt3k-wallet-addr{color:#a8e6a8;}',
    '.tt3k-wallet-float .tt3k-wallet-gas{color:#ffe066;}',
    '.tt3k-wallet-qr{margin-top:8px;padding-top:8px;border-top:1px solid rgba(120,140,120,.4);text-align:center;}',
    '.tt3k-wallet-qr[hidden]{display:none;}',
    '.tt3k-wallet-qr-canvas{display:block;margin:0 auto;width:196px;height:196px;background:#fff;padding:6px;box-sizing:content-box;border-radius:3px;image-rendering:pixelated;}',
    '.tt3k-wallet-qr-canvas[hidden]{display:none;}',
    '.tt3k-wallet-qr-hint{margin-top:6px;font-size:11px;color:#c8d0c8;word-break:break-word;white-space:pre-line;line-height:1.6;}',
    '.tt3k-wallet-qr-close{margin-top:8px;padding:3px 12px;border:1px solid #5f6a5f;border-radius:4px;background:#080808;color:#d6ddd6;font-size:12px;cursor:pointer;}',
    '.tt3k-wallet-qr-close:hover{border-color:#e8c766;color:#ffe9a8;}'
  ].join('');
  document.head.appendChild(st);
}
function walletFloatHtml(){
  return '<div class="tt3k-wallet-line tt3k-wallet-addr"></div>' +
    '<div class="tt3k-wallet-line tt3k-wallet-gas"></div>' +
    '<div class="tt3k-wallet-qr" hidden>' +
      '<canvas class="tt3k-wallet-qr-canvas" width="232" height="232"></canvas>' +
      '<div class="tt3k-wallet-qr-hint"></div>' +
      '<button type="button" class="tt3k-wallet-qr-close">关闭</button>' +
    '</div>';
}
const WALLET_QR_HINT_TEXT = '扫码获取钱包地址\n链游需要少量链上 gas 才能游玩，请充值 ETH gas 到 Base主网（或者测试网）';
let walletQrLibPromise = null;
function ensureWalletQrLib(){
  if (typeof window.qrcode === 'function') return Promise.resolve(window.qrcode);
  if (walletQrLibPromise) return walletQrLibPromise;
  const urls = [
    'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js',
    'https://unpkg.com/qrcode-generator@1.4.4/qrcode.min.js'
  ];
  walletQrLibPromise = new Promise((resolve, reject) => {
    const tryLoad = (idx) => {
      if (idx >= urls.length) { walletQrLibPromise = null; reject(new Error('二维码组件加载失败')); return; }
      const s = document.createElement('script');
      s.src = urls[idx];
      s.async = true;
      let done = false;
      const timer = setTimeout(() => {
        if (done) return; done = true;
        try { s.remove(); } catch(e){}
        tryLoad(idx + 1);
      }, 10000);
      s.onload = () => {
        if (done) return; done = true;
        clearTimeout(timer);
        if (typeof window.qrcode === 'function') resolve(window.qrcode);
        else tryLoad(idx + 1);
      };
      s.onerror = () => {
        if (done) return; done = true;
        clearTimeout(timer);
        try { s.remove(); } catch(e){}
        tryLoad(idx + 1);
      };
      document.head.appendChild(s);
    };
    tryLoad(0);
  });
  return walletQrLibPromise;
}
async function renderWalletQrInFloat(el){
  if (!el || el.hidden) return;
  const qrBox = el.querySelector('.tt3k-wallet-qr');
  if (qrBox) qrBox.hidden = false;
  const canvas = el.querySelector('.tt3k-wallet-qr-canvas');
  const hint = el.querySelector('.tt3k-wallet-qr-hint');
  if (!canvas) return;
  const a = getAuthInfo();
  const addr = a && (a.address || a.wallet) ? String(a.address || a.wallet) : '';
  if (!addr) {
    canvas.hidden = true;
    if (hint) hint.textContent = '暂无钱包地址';
    return;
  }
  if (canvas.dataset.qrAddr === addr && !canvas.hidden) {
    if (hint) hint.textContent = WALLET_QR_HINT_TEXT;
    return;
  }
  if (hint) hint.textContent = '二维码生成中…';
  try {
    const qrcodeFn = await ensureWalletQrLib();
    if (el.hidden) return;
    const cur = getAuthInfo();
    const curAddr = cur && (cur.address || cur.wallet) ? String(cur.address || cur.wallet) : '';
    if (curAddr !== addr) return;
    let qr = null;
    for (let t = 1; t <= 10; t++) {
      try {
        const candidate = qrcodeFn(t, 'M');
        candidate.addData(addr);
        candidate.make();
        qr = candidate;
        break;
      } catch(e){}
    }
    if (!qr) throw new Error('地址长度超出二维码容量');
    const count = qr.getModuleCount();
    const margin = 4;
    const total = count + margin * 2;
    const scale = 8;
    canvas.width = total * scale;
    canvas.height = total * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000000';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) ctx.fillRect((c + margin) * scale, (r + margin) * scale, scale, scale);
      }
    }
    canvas.dataset.qrAddr = addr;
    canvas.hidden = false;
    if (hint) hint.textContent = WALLET_QR_HINT_TEXT;
  } catch (err) {
    if (el.hidden) return;
    canvas.hidden = true;
    if (hint) hint.textContent = (err && err.message ? err.message : '二维码生成失败');
  }
}
window.tt3kRenderWalletFloatQr = renderWalletQrInFloat;
function addWalletHud(scene, opts){
  const auth = getAuthInfo();
  if (!auth) return null;
  ensureWalletFloatStyle();
  let el = document.getElementById('tt3kWalletFloat');
  if (!el) {
    el = document.createElement('div');
    el.id = 'tt3kWalletFloat';
    el.className = 'tt3k-wallet-float';
    el.hidden = true;
    el.setAttribute('hidden', '');
    el.innerHTML = walletFloatHtml();
    document.body.appendChild(el);
  } else if (!el.querySelector('.tt3k-wallet-qr')) {
    el.innerHTML = walletFloatHtml();
  }
  el.hidden = true;
  const qrCloseBtn = el.querySelector('.tt3k-wallet-qr-close');
  if (qrCloseBtn && !qrCloseBtn.dataset.bound) {
    qrCloseBtn.dataset.bound = '1';
    qrCloseBtn.addEventListener('click', () => {
      delete el.dataset.qrOpen;
      el.dataset.walletDismissed = '1';
      const box = el.querySelector('.tt3k-wallet-qr');
      if (box) box.hidden = true;
      el.hidden = true;
      window.dispatchEvent(new CustomEvent('tt3k-wallet-qr-closed'));
    });
  }
  el.hidden = true;
  const addrEl = el.querySelector('.tt3k-wallet-addr');
  const gasEl = el.querySelector('.tt3k-wallet-gas');
  const qrBox = el.querySelector('.tt3k-wallet-qr');
  let ethBalanceWei = null;
  let balanceAddr = '';
  let balanceRpcKey = '';
  let lowGasArmed = false;
  const activeAuth = ()=> getAuthInfo();
  const netLabelOf = (net)=> net && (net.id === 'local' ? 'Local 8545' : (net.id === 'testnet' ? 'Base Sepolia' : (net.label || '')));
  const syncVisibility = ()=>{
    const lowGasShow = lowGasArmed && el.dataset.walletDismissed !== '1' && ethBalanceWei !== null && ethBalanceWei < LOW_GAS_THRESHOLD_WEI;
    const show = el.dataset.qrOpen === '1' || lowGasShow;
    el.hidden = !show;
    if (qrBox) qrBox.hidden = !show;
    if (show) renderWalletQrInFloat(el);
  };
  const syncTexts = ()=>{
    const a = activeAuth();
    if (!a) { el.hidden = true; return; }
    const address = a.address || a.wallet || '';
    const addrSuffix = netLabelOf(a.network) ? (' (' + netLabelOf(a.network) + ')') : '';
    addrEl.textContent = uiText('钱包：', 'Wallet: ') + (address || uiText('(未获取到钱包地址)', '(no wallet address)')) + addrSuffix;
    gasEl.textContent = uiText('Gas：', 'Gas: ') + (ethBalanceWei !== null ? (formatLowGasEth(ethBalanceWei) + ' ETH') : '-- ETH');
    syncVisibility();
    const net = a.network || {};
    const rpcKey = address + '|' + (net.rpcUrl || '') + '|' + (a.rpcProvider ? 'magic' : '');
    if (rpcKey !== balanceRpcKey) {
      balanceRpcKey = rpcKey;
      balanceAddr = address;
      delete el.dataset.walletDismissed;
      lowGasArmed = false;
      ethBalanceWei = null;
      gasEl.textContent = uiText('Gas：', 'Gas: ') + '-- ETH';
      syncVisibility();
      refreshBalance(false);
    }
  };
  const refreshBalance = async (isPeriodic)=>{
    const a = activeAuth();
    if (!a) { el.hidden = true; return; }
    const address = a.address || a.wallet || '';
    const net = a.network || {};
    if (!address || (!net.rpcUrl && !a.rpcProvider)) { syncTexts(); return; }
    const val = await fetchEthBalance(address, net.rpcUrl, a.rpcProvider);
    if (balanceAddr !== address) return;
    const cur = activeAuth();
    if (cur && cur.network && cur.network.rpcUrl !== net.rpcUrl) return;
    ethBalanceWei = val;
    if (isPeriodic) lowGasArmed = true;
    syncTexts();
  };
  WALLET_HUD_REFRESH.push(syncTexts);
  syncTexts();
  const timer = scene.time && scene.time.addEvent ? scene.time.addEvent({ delay: 15000, loop: true, callback: () => refreshBalance(true) }) : null;
  scene.events.once('shutdown', ()=>{
    if (timer) timer.remove();
    const i = WALLET_HUD_REFRESH.indexOf(syncTexts);
    if (i >= 0) WALLET_HUD_REFRESH.splice(i, 1);
  });
  return el;
}
window.tt3kHideWalletFloat = ()=>{ const el = document.getElementById('tt3kWalletFloat'); if (el) { el.dataset.walletDismissed = '1'; el.hidden = true; } };
window.tt3kRefreshWalletHuds = refreshWalletHuds;

function hasFullscreen(){ return !!(document.fullscreenElement || document.webkitFullscreenElement); }
function toggleFullscreen(){
  try {
    if (hasFullscreen()) {
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } else {
      const el = document.documentElement;
      if (el.requestFullscreen) el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    }
  } catch(e){}
}

const BTN_FILL = 0x080808;
const BTN_LINE = 0x7a807a;
const BTN_LINE_HI = 0xe8c766;
function styleButton(btn, selected){
  btn.setFillStyle(BTN_FILL, 0.96);
  btn.setStrokeStyle(selected ? 2 : 1, selected ? BTN_LINE_HI : BTN_LINE, 1);
  return btn;
}
function bindButtonHover(btn, isSelected){
  btn.on('pointerover', ()=>btn.setStrokeStyle(2, BTN_LINE_HI, 1));
  btn.on('pointerout', ()=>styleButton(btn, !!(isSelected && isSelected())));
}
function drawGear(graphics, cx, cy, r, holeColor){
  const teeth = 8;
  const step = Math.PI * 2 / teeth;
  const inner = r * 0.72;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    pts.push({x:cx + Math.cos(a - step * 0.42) * inner, y:cy + Math.sin(a - step * 0.42) * inner});
    pts.push({x:cx + Math.cos(a - step * 0.20) * r,     y:cy + Math.sin(a - step * 0.20) * r});
    pts.push({x:cx + Math.cos(a + step * 0.20) * r,     y:cy + Math.sin(a + step * 0.20) * r});
    pts.push({x:cx + Math.cos(a + step * 0.42) * inner, y:cy + Math.sin(a + step * 0.42) * inner});
  }
  graphics.fillStyle(0xffffff, 1);
  graphics.fillPoints(pts, true);
  graphics.fillStyle(holeColor === undefined ? BTN_FILL : holeColor, 1);
  graphics.fillCircle(cx, cy, r * 0.32);
}
function addSettingsButton(scene, x, y, onVolumeChange, onLanguageChange){
  applyMasterVolume(scene);
  const btn = styleButton(scene.add.rectangle(x,y,40,40,BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}).setDepth(300));
  const gear = scene.add.graphics().setDepth(301);
  drawGear(gear, x, y, 12);
  const panel = scene.add.container(0,0).setDepth(310).setVisible(false);
  const bg = scene.add.rectangle(0,0,W,H,0x000000,0.65).setOrigin(0,0).setInteractive();
  const box = scene.add.rectangle(W/2,H/2,Math.min(420,W-40),340,0x182019,0.96).setStrokeStyle(2,0xf2d16b);
  const title = scene.add.text(W/2,H/2-130,uiText('设定','Settings'),{fontSize:'24px',color:'#ffe066',fontFamily:FONT}).setOrigin(0.5,0.5);
  const volLabel = scene.add.text(W/2,H/2-105,uiText('音量','Volume'),{fontSize:'18px',color:'#ddd',fontFamily:FONT}).setOrigin(0.5,0.5);
  const volMinus = styleButton(scene.add.rectangle(W/2-80,H/2-58,50,40,BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
  const volMinusTxt = scene.add.text(W/2-80,H/2-58,'-',{fontSize:'22px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
  const volTxt = scene.add.text(W/2,H/2-75,Math.round(masterVolume*100)+'%',{fontSize:'20px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
  const volPlus = styleButton(scene.add.rectangle(W/2+80,H/2-58,50,40,BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
  const volPlusTxt = scene.add.text(W/2+80,H/2-58,'+',{fontSize:'22px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
  const langTitle = scene.add.text(W/2,H/2-20,uiText('语言','Language'),{fontSize:'18px',color:'#ddd',fontFamily:FONT}).setOrigin(0.5,0.5);
  const zhBtn = styleButton(scene.add.rectangle(W/2-60,H/2+20,100,40,BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
  const zhTxt = scene.add.text(W/2-60,H/2+20,'中文',{fontSize:'18px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
  const enBtn = styleButton(scene.add.rectangle(W/2+60,H/2+20,100,40,BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
  const enTxt = scene.add.text(W/2+60,H/2+20,'English',{fontSize:'18px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
  const fsBtn = styleButton(scene.add.rectangle(W/2,H/2+80,220,46,BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
  const fsTxt = scene.add.text(W/2,H/2+80,uiText('进入全屏','Enter Fullscreen'),{fontSize:'18px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
  const closeBtn = styleButton(scene.add.rectangle(W/2,H/2+140,220,46,BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
  const closeTxt = scene.add.text(W/2,H/2+140,uiText('关闭','Close'),{fontSize:'18px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
  panel.add([bg,box,title,volLabel,volMinus,volMinusTxt,volTxt,volPlus,volPlusTxt,langTitle,zhBtn,zhTxt,enBtn,enTxt,fsBtn,fsTxt,closeBtn,closeTxt]);
  const state = { open:false, panel };
  state.close = ()=>{ state.open = false; panel.setVisible(false); };
  const stop = (p,lx,ly,ev)=>{ if(ev) ev.stopPropagation(); };
  const syncLang = ()=>{
    styleButton(zhBtn, lang !== 'en');
    styleButton(enBtn, lang === 'en');
    title.setText(uiText('设定','Settings'));
    volLabel.setText(uiText('音量','Volume'));
    langTitle.setText(uiText('语言','Language'));
    fsTxt.setText(hasFullscreen() ? uiText('退出全屏','Exit Fullscreen') : uiText('进入全屏','Enter Fullscreen'));
    closeTxt.setText(uiText('关闭','Close'));
  };
  state.refreshLabels = syncLang;
  const refreshVolume = ()=>{
    volTxt.setText(Math.round(masterVolume * 100) + '%');
    if (onVolumeChange) onVolumeChange(masterVolume);
  };
  state.refresh = refreshVolume;
  const changeVolume = (delta)=>{ setMasterVolume(scene, masterVolume + delta); refreshVolume(); };
  btn.on('pointerover',()=>{ btn.setStrokeStyle(2, BTN_LINE_HI, 1); gear.clear(); drawGear(gear, x, y, 12, BTN_LINE_HI); });
  btn.on('pointerout',()=>{ styleButton(btn, false); gear.clear(); drawGear(gear, x, y, 12); });
  btn.on('pointerdown',(p,lx,ly,ev)=>{
    stop(p,lx,ly,ev);
    state.open = true;
    panel.setVisible(true);
    syncLang();
    refreshVolume();
  });
  bg.on('pointerdown', stop);
  volMinus.on('pointerdown',(p,lx,ly,ev)=>{ stop(p,lx,ly,ev); changeVolume(-0.1); });
  volPlus.on('pointerdown',(p,lx,ly,ev)=>{ stop(p,lx,ly,ev); changeVolume(0.1); });
  const chooseLang = (v)=>{ saveLang(v); syncLang(); if (onLanguageChange) onLanguageChange(); };
  zhBtn.on('pointerdown',(p,lx,ly,ev)=>{ stop(p,lx,ly,ev); chooseLang('zh'); });
  enBtn.on('pointerdown',(p,lx,ly,ev)=>{ stop(p,lx,ly,ev); chooseLang('en'); });
  fsBtn.on('pointerdown',(p,lx,ly,ev)=>{ stop(p,lx,ly,ev); toggleFullscreen(); state.close(); });
  closeBtn.on('pointerdown',(p,lx,ly,ev)=>{ stop(p,lx,ly,ev); state.close(); });
  return state;
}

// ---- Onchain card conversion ----
function onchainToCard(raw){
  if (!raw || typeof raw !== 'object') return null;
  if (raw.top !== undefined || raw.left !== undefined) {
    return {
      id: raw.id,
      name: raw.name || '?',
      level: Number(raw.level) || 1,
      top: Number(raw.top) || 1,
      left: Number(raw.left) || 1,
      right: Number(raw.right) || 1,
      bottom: Number(raw.bottom) || 1,
      exp: Number(raw.exp) || 0,
      locked_by: raw.locked_by,
      owner: raw.owner,
      raw
    };
  }
  const s = raw.stats || {};
  const num = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : 1;
  };
  return {
    id: raw.id,
    name: raw.name || '?',
    level: Number(raw.level) || 1,
    top: num(s.u),
    left: num(s.l),
    right: num(s.r),
    bottom: num(s.d),
    exp: Number(raw.exp) || 0,
    locked_by: raw.locked_by,
    owner: raw.owner,
    raw
  };
}
function pvpCardMap(state){
  const map = {};
  const entries = (state && Array.isArray(state.cards)) ? state.cards : [];
  for (const entry of entries) {
    if (!entry) continue;
    const raw = (entry.card && typeof entry.card === 'object') ? entry.card : (entry.name ? entry : null);
    if (!raw) continue;
    const card = onchainToCard(raw);
    if (!card) continue;
    const id = String(raw.id !== undefined ? raw.id : entry.id);
    map[id] = card;
  }
  return map;
}
function pvpOwnerAddress(state){
  const auth = getAuthInfo();
  const candidates = [state && state.owner, auth && (auth.address || auth.wallet)];
  for (const c of candidates) {
    if (c) return String(c).toLowerCase();
  }
  return '';
}
function pvpPlacedIds(game){
  const set = new Set();
  if (game && game.placed && typeof game.placed === 'object') {
    Object.keys(game.placed).forEach(k => set.add(String(k)));
  }
  if (game && Array.isArray(game.board)) {
    game.board.forEach(cid => { if (cid !== null && cid !== undefined) set.add(String(cid)); });
  }
  return set;
}
function pvpGameHandIds(game, addr, placed){
  const hands = game && game.hands && typeof game.hands === 'object' ? game.hands : {};
  const target = String(addr || '').toLowerCase();
  for (const key of Object.keys(hands)) {
    if (String(key).toLowerCase() === target) {
      return (hands[key] || []).map(String).filter(id => !placed || !placed.has(id));
    }
  }
  return [];
}
function pvpCellOwners(game, owner, opponent){
  const ctrl = game && game.board_control && typeof game.board_control === 'object' ? game.board_control : {};
  const cellAddr = {};
  const legacyAddr = {};
  for (const key of Object.keys(ctrl)) {
    const val = ctrl[key];
    const keyLower = String(key).toLowerCase();
    if (Array.isArray(val)) {
      for (const ci of val) cellAddr[Number(ci)] = keyLower;
    } else if (val !== null && val !== undefined) {
      legacyAddr[key] = String(val).toLowerCase();
    }
  }
  return { cellAddr, legacyAddr };
}
function pvpExtractCards(state, role, map){
  if (!state) return [];
  const rawList = role === 'player' ? state.playerCards : state.opponentCards;
  if (Array.isArray(rawList) && rawList.length) {
    return rawList.map(item => {
      if (item && typeof item === 'object') return onchainToCard(item);
      return map[String(item)] || null;
    }).filter(Boolean);
  }
  const owner = pvpOwnerAddress(state);
  const game = state.pvpGame;
  if (game && owner) {
    const placed = pvpPlacedIds(game);
    if (role === 'player') return pvpGameHandIds(game, owner, placed).map(id => map[id]).filter(Boolean);
    const opponent = game.opponent ? String(game.opponent).toLowerCase() : '';
    return opponent ? pvpGameHandIds(game, opponent, placed).map(id => map[id]).filter(Boolean) : [];
  }
  if (role !== 'player') return [];
  const team = Array.isArray(state.team) ? state.team.map(String) : [];
  const others = Array.isArray(state.others) ? state.others.map(String) : [];
  const ids = [...team, ...others];
  if (!ids.length) ids.push(...Object.keys(map));
  return ids.map(id => map[id]).filter(Boolean);
}
function pvpGroupCards(state, group, map){
  if (!state) return [];
  const ids = Array.isArray(state[group]) ? state[group].map(String) : [];
  if (ids.length) return ids.map(id => map[id]).filter(Boolean);
  const entries = Array.isArray(state.cards) ? state.cards : [];
  return entries.filter(e => e && e.group === group).map(e => map[String(e.id)]).filter(Boolean);
}
function handMetrics(n, maxWidth, maxCardW){
  const w = Math.max(40, Math.min(maxCardW, Math.floor((maxWidth - (n - 1) * 6) / Math.max(1, n))));
  return { w, h: Math.round(w * HAND_H / HAND_W), step: w + 6 };
}
function cardDisplayName(card){
  if (!card) return '?';
  const file = CHAR_FILE[card.name] || (CHAR_ATLAS_CELLS[card.name] ? card.name : null);
  return CHAR_FILE[card.name] ? card.name : (PNYIN_TO_CN[file] || card.name);
}
function setTeamAvailable(){
  const actions = window.tt3kPvpActions;
  const net = window.tt3kAuth && window.tt3kAuth.network;
  return !!(actions && actions.setTeam && net && (net.id === 'local' || net.id === 'testnet'));
}
function mintAvailable(){
  const actions = window.tt3kPvpActions;
  const net = window.tt3kAuth && window.tt3kAuth.network;
  return !!(actions && actions.mintCards && net && (net.id === 'local' || net.id === 'testnet'));
}
function currentTeamIds(){
  const st = window.tt3kPvpState || (window.tt3kAuth && window.tt3kAuth.onchain) || null;
  return Array.isArray(st && st.team) ? st.team.map(String) : [];
}
function currentOtherIds(){
  const st = window.tt3kPvpState || (window.tt3kAuth && window.tt3kAuth.onchain) || null;
  return Array.isArray(st && st.others) ? st.others.map(String) : [];
}
function syncLobbyDraft(teamIds, otherIds){
  const st = window.tt3kPvpState;
  if (!st) return;
  st.team = teamIds.slice();
  st.others = otherIds.slice();
  const tset = new Set(teamIds), oset = new Set(otherIds);
  if (Array.isArray(st.cards)) st.cards.forEach(e => {
    if (!e) return;
    const id = String(e.id);
    e.group = tset.has(id) ? 'team' : (oset.has(id) ? 'others' : 'extra');
  });
  if (window.tt3kAuth) {
    window.tt3kAuth.team = st.team;
    window.tt3kAuth.others = st.others;
  }
}
function computeLobbyDrop(drag, target){
  const team = currentTeamIds(), others = currentOtherIds();
  const srcList = drag.group === 'team' ? team : others;
  const srcIdx = srcList.indexOf(drag.id);
  if (srcIdx < 0) return null;
  if (target) {
    if (target.id === drag.id) return null;
    const dstList = target.group === 'team' ? team : others;
    const dstIdx = dstList.indexOf(target.id);
    if (dstIdx < 0) return null;
    const tmp = srcList[srcIdx];
    srcList[srcIdx] = dstList[dstIdx];
    dstList[dstIdx] = tmp;
    return { team, others };
  }
  if (drag.group === 'team') {
    srcList.splice(srcIdx, 1);
    others.push(drag.id);
    return { team, others };
  }
  if (team.length < 5) {
    srcList.splice(srcIdx, 1);
    team.push(drag.id);
    return { team, others };
  }
  return null;
}
async function submitSetTeam(teamIds, after){
  const actions = window.tt3kPvpActions;
  if (!actions || !actions.setTeam) {
    txMessage = uiText('当前网络不支持 set_team。', 'set_team is not available on this network.');
    if (after) after();
    return;
  }
  txBusy = true;
  txMessage = uiText('正在提交 set_team…', 'Submitting set_team...');
  if (after) after();
  try {
    const res = await actions.setTeam(teamIds);
    txMessage = uiText('set_team 已上链：', 'set_team sent: ') + String(res && res.txHash || '').slice(0, 14) + '…';
  } catch (err) {
    txMessage = uiText('set_team 失败：', 'set_team failed: ') + (err && err.message ? err.message : String(err));
  } finally {
    txBusy = false;
    if (after) after();
  }
}
function makeDragGhost(scene, card, w, h){
  const cont = scene.add.container(0, 0).setDepth(250);
  cont.add([
    scene.add.rectangle(0, 0, w, h, 0x050608, 0.94).setOrigin(0, 0).setStrokeStyle(2, 0xe8c766, 1),
    scene.add.rectangle(6, 6, w - 12, Math.round(h * 0.45), OWNER_COLORS.team.panel).setOrigin(0, 0),
    scene.add.text(6, 8, '#' + card.id + ' ' + cardDisplayName(card), {fontSize:'12px', color:'#fff', fontFamily:FONT}).setOrigin(0, 0),
    scene.add.text(6, Math.round(h * 0.56), uiText('上','U') + card.top + ' ' + uiText('右','R') + card.right + ' ' + uiText('下','D') + card.bottom + ' ' + uiText('左','L') + card.left, {fontSize:'11px', color:'#fff399', fontFamily:FONT}).setOrigin(0, 0)
  ]);
  return cont;
}

// ---- Match state ----
let board = [];
let handP = [], handA = [];
let teamCards = [], otherCards = [];
let turn = 'player';
let selected = null;
let aiTimer = 0;
let result = null;
let sandbox = true;
let readonly = false;
let activeGame = null;
let txBusy = false;
let txMessage = '';

function sideValue(card, side){ return card[side]; }
function numText(v){ return v>=10 ? 'A' : String(v); }
function cellRect(i){ const col=i%3, row=Math.floor(i/3); return { x:BOARD_X+col*(CELL_W+GAP), y:BOARD_Y+row*(CELL_H+GAP), w:CELL_W, h:CELL_H }; }
function cellAt(mx,my){ for(let i=0;i<9;i++){ const r=cellRect(i); if(mx>=r.x&&mx<=r.x+r.w&&my>=r.y&&my<=r.y+r.h) return i;} return null; }
function boardCount(owner){ let n=0; for(let i=0;i<9;i++){ if(board[i] && board[i].owner===owner) n++; } return n; }
function score(owner){ return boardCount(owner) + (owner==='player' ? handP.length : handA.length); }

let lastPvpStateKey = '';
let pvpMyAddr = '';
let pvpOppAddr = '';
function pvpStateKey(st){
  if (!st) return '';
  const g = st.pvpGame;
  return JSON.stringify([
    st.owner ? String(st.owner).toLowerCase() : '',
    st.activePvpId,
    g && g.status, g && g.turn, g && g.result, g && g.move_no, g && g.last_move,
    g && g.board, g && g.board_control, g && g.placed, g && g.hands,
    Array.isArray(st.team) ? st.team.map(String) : [],
    Array.isArray(st.others) ? st.others.map(String) : [],
    Array.isArray(st.cards) ? st.cards.map(e => [e.id, e.card && e.card.locked_by]) : []
  ]);
}
function newPvpMatch(){
  const prevHandKey = handP.map(c => String(c.id)).join(',');
  const prevSelected = selected;
  board = new Array(9).fill(null);
  result = null;
  selected = null;
  turn = 'player';
  aiTimer = 0;
  readonly = false;
  activeGame = null;
  teamCards = [];
  otherCards = [];
  const st = window.tt3kPvpState || (window.tt3kAuth && window.tt3kAuth.onchain) || null;
  const map = pvpCardMap(st);
  const owner = pvpOwnerAddress(st);
  const game = st && st.pvpGame;
  pvpMyAddr = owner;
  const creatorAddr = game && game.creator ? String(game.creator).toLowerCase() : '';
  const opponentAddr = game && game.opponent ? String(game.opponent).toLowerCase() : '';
  pvpOppAddr = game && game.status !== 'waiting' ? (owner && creatorAddr === owner ? opponentAddr : creatorAddr) : '';
  if (game && owner && game.status && (st && st.activePvpId || game.status === 'finished')) {
    activeGame = game;
    if (window.tt3kPvpNotice) {
      txMessage = String(window.tt3kPvpNotice);
      window.tt3kPvpNotice = '';
    }
    readonly = true;
    sandbox = false;
    const opponent = pvpOppAddr;
    const creator = creatorAddr;
    const placed = pvpPlacedIds(game);
    handP = pvpGameHandIds(game, owner, placed).map(id => map[id]).filter(Boolean);
    handA = opponent ? pvpGameHandIds(game, opponent, placed).map(id => map[id]).filter(Boolean) : [];
    const { cellAddr, legacyAddr } = pvpCellOwners(game, owner, opponent);
    const ids = Array.isArray(game.board) ? game.board : [];
    board = [];
    for (let i = 0; i < 9; i++) {
      const cid = ids[i];
      if (cid === null || cid === undefined) { board.push(null); continue; }
      const card = map[String(cid)];
      if (!card) { board.push(null); continue; }
      const addr = cellAddr[i] || legacyAddr[String(cid)] || creator || owner;
      const own = addr === owner ? 'player' : 'ai';
      board.push({ card, owner: own, colorOwner: addr, flash: 0 });
    }
    if (game.status === 'finished') {
      const isCreator = creator === owner;
      const my = Number(isCreator ? game.score_creator : game.score_opponent) || 0;
      const opp = Number(isCreator ? game.score_opponent : game.score_creator) || 0;
      const won = game.winner ? (String(game.winner).toLowerCase() === owner) : ((isCreator && game.result === 'creator_wins') || (!isCreator && game.result === 'opponent_wins'));
      result = uiText(game.result === 'draw' ? '平局' : (won ? '你赢了' : '你输了'), game.result === 'draw' ? 'Draw' : (won ? 'You win' : 'You lose')) + '  ' + my + ' : ' + opp + '  (PVP #' + (game.id || st.activePvpId) + ')';
      turn = 'over';
    } else if (game.status === 'waiting') {
      turn = 'ai';
    } else {
      turn = String(game.turn || '').toLowerCase() === owner ? 'player' : 'ai';
    }
    if (prevSelected !== null && handP.map(c => String(c.id)).join(',') === prevHandKey && prevSelected < handP.length) selected = prevSelected;
    lastPvpStateKey = pvpStateKey(st);
    return;
  }
  teamCards = pvpGroupCards(st, 'team', map);
  otherCards = pvpGroupCards(st, 'others', map);
  handP = [];
  handA = [];
  sandbox = true;
  turn = 'over';
  selected = null;
  lastPvpStateKey = pvpStateKey(st);
}

async function submitOnchainMove(cardId, cellIdx){
  const actions = window.tt3kPvpActions;
  if (!activeGame || !actions || !actions.pvpMove) {
    txMessage = uiText('未接入链上出牌。', 'Onchain move not available.');
    return;
  }
  txBusy = true;
  txMessage = uiText('正在提交链上出牌…', 'Submitting onchain move...');
  if (window.tt3kPvpReload) window.tt3kPvpReload();
  try {
    const res = await actions.pvpMove(activeGame.id, cardId, cellIdx);
    txMessage = uiText('出牌已上链：', 'Move sent: ') + String(res && res.txHash || '').slice(0, 14) + '…';
  } catch (err) {
    txMessage = uiText('出牌失败：', 'Move failed: ') + (err && err.message ? err.message : String(err));
  } finally {
    txBusy = false;
    if (window.tt3kPvpReload) window.tt3kPvpReload();
  }
}

async function forceCloseGame(){
  const actions = window.tt3kPvpActions;
  const gid = activeGame && activeGame.id;
  if (!gid || !actions || !actions.pvpClose) {
    txMessage = uiText('未接入强制结束。', 'Force close not available.');
    return;
  }
  txBusy = true;
  txMessage = uiText('正在提交强制结束交易…', 'Submitting force close tx...');
  if (window.tt3kPvpReload) window.tt3kPvpReload();
  try {
    const res = await actions.pvpClose(gid);
    txMessage = uiText('PVP #' + gid + ' 已强制结束：', 'PVP #' + gid + ' force closed: ') + String(res && res.txHash || '').slice(0, 14) + '…';
  } catch (err) {
    txMessage = uiText('强制结束失败：', 'Force close failed: ') + (err && err.message ? err.message : String(err));
  } finally {
    txBusy = false;
    if (window.tt3kPvpReload) window.tt3kPvpReload();
  }
}

function checkEnd(){
  let filled = 0;
  for(let i=0;i<9;i++){ if(board[i]) filled++; }
  if(filled === 9 || (handP.length === 0 && handA.length === 0)){
    const ps = score('player'), as = score('ai');
    if(ps > as) result = '你赢了!  ' + ps + ' : ' + as;
    else if(ps < as) result = '你输了...  ' + ps + ' : ' + as;
    else result = '平局  ' + ps + ' : ' + as;
    turn = 'over';
  }
}

function placeCard(owner, handIdx, cellIdx){
  const hand = owner==='player' ? handP : handA;
  const card = hand[handIdx];
  if (!card) return false;
  hand.splice(handIdx, 1);
  board[cellIdx] = { card, owner, flash:0 };
  const col = cellIdx % 3;
  const row = Math.floor(cellIdx / 3);
  for(const d of DIRS){
    const nc = col + d.dx, nr = row + d.dy;
    if(nc>=0 && nc<=2 && nr>=0 && nr<=2){
      const ni = nr*3 + nc;
      const occ = board[ni];
      if(occ && occ.owner !== owner){
        const mine = sideValue(card, d.side);
        const theirs = sideValue(occ.card, OPP[d.side]);
        if(mine > theirs){ occ.owner = owner; occ.flash = 0.6; }
      }
    }
  }
  selected = null;
  checkEnd();
  return turn !== 'over';
}

function aiMove(){
  let best=null, bestScore=null;
  for(let hi=0; hi<handA.length; hi++){
    const card = handA[hi];
    for(let ci=0; ci<9; ci++){
      if(!board[ci]){
        let flips=0;
        const col=ci%3, row=Math.floor(ci/3);
        for(const d of DIRS){
          const nc=col+d.dx, nr=row+d.dy;
          if(nc>=0 && nc<=2 && nr>=0 && nr<=2){
            const ni=nr*3+nc;
            const occ=board[ni];
            if(occ && occ.owner==='player'){
              if(sideValue(card,d.side) > sideValue(occ.card,OPP[d.side])) flips++;
            }
          }
        }
        let defended=0;
        for(const d of DIRS){
          const nc=col+d.dx, nr=row+d.dy;
          if(nc<0 || nc>2 || nr<0 || nr>2){ defended++; }
          else {
            const ni=nr*3+nc;
            const occ=board[ni];
            if(occ && occ.owner==='ai') defended++;
            else if(occ && sideValue(occ.card,OPP[d.side]) >= sideValue(card,d.side)) defended++;
          }
        }
        const s = flips*100 + defended*8 + Math.floor(Math.random()*9);
        if(bestScore===null || s>bestScore){ bestScore=s; best={hi,ci}; }
      }
    }
  }
  if(best){ placeCard('ai', best.hi, best.ci); }
}

class PvpScene extends Phaser.Scene {
  constructor(){ super('PvpScene'); }
  preload(){
    if (!this.textures.exists('char_atlas')) this.load.image('char_atlas', 'char_atlas.png');
    this.load.on('loaderror', ()=>{});
  }
  create(){
    this.sound.stopByKey('introBgm');
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
    const bg = this.add.graphics().setDepth(-10);
    bg.fillStyle(0x09140c, 0.8); bg.fillRect(0, 0, W, H);

    this.walletHud = addWalletHud(this);
    const hudOffsetY = this.walletHud ? 48 : 0;
    this.titleText = this.add.text(20, 20 + hudOffsetY, '', {fontSize:'18px', color:'#9cf', fontFamily:FONT})
      .setShadow(0, 0, '#666666', 4, true, true).setStroke('#666666', 2);
    this.hint = this.add.text(20, 42 + hudOffsetY, '', {fontSize:'15px', color:'#fff', fontFamily:FONT});
    this.scoreAi = this.add.text(20, 66 + hudOffsetY, '', {fontSize:'15px', color:'#ff9090', fontFamily:FONT});
    this.scoreP = this.add.text(W - 20, 66 + hudOffsetY, '', {fontSize:'15px', color:'#9db8ff', fontFamily:FONT}).setOrigin(1, 0);

    this.settings = addSettingsButton(this, W - 60, 40);

    this.lobbyCards = [];
    this.teamArea = null;
    this.otherArea = null;
    this.lobbyDrag = null;
    this.dragGhost = null;
    this.hoverHighlight = this.add.rectangle(0, 0, 10, 10, 0xffff33, 0.12).setStrokeStyle(2, 0xffff33, 0.95).setOrigin(0, 0).setDepth(200).setVisible(false);
    this.dropHighlight = this.add.rectangle(0, 0, 10, 10, 0x99ff99, 0.18).setStrokeStyle(3, 0x99ff99, 1).setOrigin(0, 0).setDepth(200).setVisible(false);
    this.tooltipBox = this.add.rectangle(0, 0, 10, 10, 0x050806, 0.96).setStrokeStyle(1, 0xe8c766, 1).setOrigin(0, 0).setDepth(400).setVisible(false);
    this.tooltipText = this.add.text(0, 0, '', {fontSize:'13px', color:'#fff3cf', fontFamily:FONT}).setOrigin(0, 0).setDepth(401).setVisible(false);
    this.setTeamEnabled = false;
    this.setTeamBtn = styleButton(this.add.rectangle(W/2, H - 46, 250, 44, BTN_FILL).setOrigin(0.5, 0.5).setInteractive({useHandCursor:true}).setDepth(50));
    this.setTeamTxt = this.add.text(W/2, H - 46, '', {fontSize:'15px', color:'#fff', fontFamily:FONT}).setOrigin(0.5, 0.5).setDepth(51);
    bindButtonHover(this.setTeamBtn, ()=>this.setTeamEnabled);
    this.setTeamBtn.on('pointerdown', (p,lx,ly,ev)=>{
      if (ev) ev.stopPropagation();
      if (!this.setTeamEnabled || txBusy) return;
      submitSetTeam(currentTeamIds(), ()=>{ newPvpMatch(); this.refresh(); });
    });
    this.mintBtn = styleButton(this.add.rectangle(W/2, H - 46, 250, 44, BTN_FILL).setOrigin(0.5, 0.5).setInteractive({useHandCursor:true}).setDepth(50));
    this.mintTxt = this.add.text(W/2, H - 46, uiText('铸造 5 张卡牌', 'Mint 5 Cards'), {fontSize:'15px', color:'#ffe9a8', fontFamily:FONT}).setOrigin(0.5, 0.5).setDepth(51);
    bindButtonHover(this.mintBtn);
    this.mintBtn.on('pointerdown', (p,lx,ly,ev)=>{
      if (ev) ev.stopPropagation();
      if (window.tt3kPvpUI) window.tt3kPvpUI.openMint();
    });

    const closeY = MOBILE ? 260 : 138;
    this.closeGameBtn = styleButton(this.add.rectangle(95, closeY, 150, 36, 0x5a1616).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    this.closeGameTxt = this.add.text(95, closeY, uiText('强制结束 PVP', 'Force Close PVP'), {fontSize:'13px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    bindButtonHover(this.closeGameBtn);
    this.closeGameBtn.on('pointerdown', (p,lx,ly,ev)=>{ if(ev) ev.stopPropagation(); forceCloseGame(); });
    this.syncBtn = styleButton(this.add.rectangle(255, closeY, 100, 36, BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    this.syncTxt = this.add.text(255, closeY, uiText('刷新', 'Refresh'), {fontSize:'13px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    bindButtonHover(this.syncBtn);
    this.syncBtn.on('pointerdown', (p,lx,ly,ev)=>{ if(ev) ev.stopPropagation(); if(window.tt3kPvpActions) window.tt3kPvpActions.refresh(); });
    this.challengeBtn = styleButton(this.add.rectangle(95, closeY, 140, 36, BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    this.challengeTxt = this.add.text(95, closeY, uiText('挑战', 'Challenge'), {fontSize:'14px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    bindButtonHover(this.challengeBtn);
    this.challengeBtn.on('pointerdown', (p,lx,ly,ev)=>{ if(ev) ev.stopPropagation(); if(window.tt3kPvpUI) window.tt3kPvpUI.openChallenge(); });
    this.joinBtn = styleButton(this.add.rectangle(245, closeY, 140, 36, BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    this.joinTxt = this.add.text(245, closeY, uiText('加入', 'Join'), {fontSize:'14px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    bindButtonHover(this.joinBtn);
    this.joinBtn.on('pointerdown', (p,lx,ly,ev)=>{ if(ev) ev.stopPropagation(); if(window.tt3kPvpUI) window.tt3kPvpUI.openJoin(); });

    this.cellBg = [];
    for(let i=0;i<9;i++){
      const r = cellRect(i);
      const rect = this.add.rectangle(r.x,r.y,r.w,r.h,0x050a07).setOrigin(0,0);
      this.cellBg.push(rect);
    }
    this.boardCards = new Array(9).fill(null);
    this.selCellHl = [];
    this.playerHandC = [];
    this.aiHandC = [];
    this.groupLabels = [];
    this.overlayRefs = new Array(9).fill(null);

    this.resultOverlay = this.add.container(0,0).setDepth(100).setVisible(false);
    const roBg = this.add.rectangle(0,0,W,H,0x000000,0.6).setOrigin(0,0);
    this.resultText = this.add.text(W/2,H/2-60,'',{fontSize:'24px',color:'#ffe066',fontFamily:FONT}).setOrigin(0.5,0);
    this.resultSub = this.add.text(W/2,H/2-20,'',{fontSize:'16px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0);
    const closeBtn = styleButton(this.add.rectangle(W/2, H/2+50, 220, 50, BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    const closeTxt = this.add.text(W/2, H/2+50, uiText('关闭','Close'), {fontSize:'18px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    bindButtonHover(closeBtn);
    closeBtn.on('pointerdown', ()=>{
      const st = window.tt3kPvpState;
      if (st) st.pvpGame = null;
      const auth = window.tt3kAuth;
      if (auth) auth.pvpGame = null;
      try { if (auth && auth.address) localStorage.removeItem('tt3k_pvp_last_game:' + String(auth.address).toLowerCase()); } catch(e){}
      lastPvpStateKey = pvpStateKey(st);
      newPvpMatch();
      this.refresh();
    });
    this.resultOverlay.add([roBg, this.resultText, this.resultSub, closeBtn, closeTxt]);

    window.tt3kPvpReload = ()=>{
      const st = window.tt3kPvpState || (window.tt3kAuth && window.tt3kAuth.onchain) || null;
      if (pvpStateKey(st) === lastPvpStateKey) { this.refresh(); return; }
      newPvpMatch();
      this.refresh();
    };
    window.tt3kPvpSetMessage = (msg)=>{ txMessage = msg || ''; this.refresh(); };
    this.input.on('pointerdown', (p)=>this.onPointerDown(p.x,p.y));
    this.input.on('dragstart', (p,obj)=>this.startLobbyDrag(p,obj));
    this.input.on('drag', (p,obj)=>{
      if (this.lobbyDrag && this.lobbyDrag.obj === obj) this.updateDrag(p.x,p.y);
    });
    this.input.on('dragend', (p,obj)=>{
      if (this.lobbyDrag && this.lobbyDrag.obj === obj) this.endLobbyDrag(p.x,p.y);
    });
    this.input.keyboard.on('keydown-R', ()=>{
      if(this.settings && this.settings.open) return;
      if (window.tt3kPvpActions && window.tt3kPvpActions.refresh) window.tt3kPvpActions.refresh();
      else { newPvpMatch(); this.refresh(); }
    });
    this.input.keyboard.on('keydown-ESC', ()=>{
      if (this.settings && this.settings.open) { this.settings.close(); return; }
    });

    newPvpMatch();
    this.refresh();
  }

  update(time, delta){
    if (this.lobbyDrag) this.updateDrag(this.input.activePointer.x, this.input.activePointer.y);
    else this.updateLobbyHover(this.input.activePointer.x, this.input.activePointer.y);
    if(this.selCellHl && this.selCellHl.length && turn==='player'){
      const pulse = 0.10 + 0.05 * (1 + Math.sin(time / 220));
      const alpha = selected!==null ? pulse + 0.14 : pulse;
      for(const hl of this.selCellHl) hl.setFillStyle(0xffff33, alpha);
    }
    for(let i=0;i<9;i++){
      const c = board[i];
      if(c && c.flash>0){
        c.flash = Math.max(0, c.flash - delta/1000);
        const ov = this.overlayRefs[i];
        if(ov) ov.setAlpha(c.flash/0.6*0.8);
      }
    }
    if(turn==='ai' && !readonly){
      aiTimer -= delta/1000;
      if(aiTimer<=0){
        if(handA.length > 0) aiMove();
        if(turn==='ai'){
          if(handP.length > 0){ turn = 'player'; aiTimer = 0; }
          else if(handA.length > 0){ aiTimer = 0.4; }
          else { checkEnd(); turn = 'over'; aiTimer = 0; }
        }
        this.refresh();
      }
    }
    const auth = getAuthInfo();
    const addr = auth && (auth.address || auth.wallet) ? String(auth.address || auth.wallet) : '';
    const authShort = addr ? shortAddr(addr) : '';
    const showClose = !!(activeGame && (activeGame.status === 'active' || activeGame.status === 'waiting') && window.tt3kPvpActions && window.tt3kPvpActions.pvpClose);
    this.closeGameBtn.setVisible(showClose);
    this.closeGameTxt.setVisible(showClose);
    this.syncBtn.setVisible(showClose);
    this.syncTxt.setVisible(showClose);
    this.challengeBtn.setVisible(!activeGame);
    this.challengeTxt.setVisible(!activeGame);
    this.joinBtn.setVisible(!activeGame);
    this.joinTxt.setVisible(!activeGame);
    const canShowMint = !activeGame && !teamCards.length && !otherCards.length && mintAvailable();
    this.mintBtn.setVisible(canShowMint);
    this.mintTxt.setVisible(canShowMint);
    this.titleText.setText(uiText('PVP 对战', 'PVP Battle') + (activeGame ? (' · PVP #' + (activeGame.id || '')) : (authShort ? (' · ' + authShort) : '')));
    if(!activeGame){
      const noCards = !teamCards.length && !otherCards.length;
      const mintModalOpen = !!(window.tt3kPvpUI && window.tt3kPvpUI.isMintOpen && window.tt3kPvpUI.isMintOpen());
      this.hint.setText(noCards
        ? (mintAvailable()
          ? (mintModalOpen
            ? uiText('当前账号暂无卡牌，请在弹出的窗口中点选 5 张卡牌，铸造后会自动加入队伍。', 'No cards yet. Pick 5 cards in the mint window to mint into your team.')
            : (txMessage || uiText('当前账号暂无卡牌，点击「铸造 5 张卡牌」弹出窗口并选择 5 张卡牌。', 'No cards yet. Click "Mint 5 Cards" to open the mint window.')))
          : uiText('当前账号暂无卡牌。', 'No cards yet.'))
        : (txMessage || uiText('悬停卡牌查看号码，拖拽卡牌替换/移出队伍；满 5 张可点击「设置队伍」。点击「挑战」或「加入」发起/加入对战。', 'Hover a card for its number, drag cards to swap into/out of Team; click Set Team with 5 cards. Challenge or Join for PVP.')));
      this.scoreAi.setText('');
      this.scoreP.setText(uiText('队伍 ', 'Team ') + teamCards.length + uiText(' / 其他 ', ' / Others ') + otherCards.length);
    } else if(txMessage){
      this.hint.setText(txMessage);
    } else if(activeGame && readonly){
      if(activeGame.status === 'waiting'){
        this.hint.setText(uiText('链上 PVP #' + (activeGame.id || '') + '：等待对手加入（把编号 ' + (activeGame.id || '') + ' 发给对手）。', 'Onchain PVP #' + (activeGame.id || '') + ': waiting for opponent to join (share id ' + (activeGame.id || '') + ').'));
      } else if(turn==='player'){
        this.hint.setText(uiText('链上 PVP #' + (activeGame.id || '') + '：轮到你出牌，黄色空格可落子；选牌后点击空格提交。', 'Onchain PVP #' + (activeGame.id || '') + ': your turn - yellow empty cells are valid; pick a card and click one.'));
      } else if(turn==='ai'){
        this.hint.setText(uiText('链上 PVP #' + (activeGame.id || '') + '：等待对手出牌…', 'Onchain PVP #' + (activeGame.id || '') + ': waiting for opponent...'));
      } else {
        this.hint.setText('');
      }
    } else if(!handP.length && !handA.length && boardCount('player') === 0){
      this.hint.setText(uiText('未加载到链上卡牌，请刷新页面重新加载。', 'No onchain cards loaded. Please refresh the page.'));
    } else if(turn==='player'){
      this.hint.setText(sandbox
        ? uiText('沙盒：选择链上卡牌，再点击棋盘格子出牌。', 'Sandbox: pick an onchain card, then a board cell.')
        : uiText('轮到你：选择手牌并放置到棋盘。', 'Your turn: pick a hand card and place it.'));
    } else if(turn==='ai'){
      this.hint.setText(uiText('对手思考中...', 'Opponent thinking...'));
    } else {
      this.hint.setText('');
    }
    if(activeGame){
      const myCol = paletteForAddr(pvpMyAddr);
      const oppCol = paletteForAddr(pvpOppAddr);
      this.scoreAi.setColor(hexColor(oppCol.border));
      this.scoreP.setColor(hexColor(myCol.border));
      this.scoreAi.setText(uiText('对手 ', 'Opponent ') + shortAddr(pvpOppAddr) + ' ' + boardCount('ai') + uiText(' 场上 / ', ' on board / ') + handA.length + uiText(' 手牌 / 已出 ', ' hand / played ') + Math.max(0, 5 - handA.length));
      this.scoreP.setText(uiText('己方 ', 'You ') + shortAddr(pvpMyAddr) + ' ' + boardCount('player') + uiText(' 场上 / ', ' on board / ') + handP.length + uiText(' 手牌 / 已出 ', ' hand / played ') + Math.max(0, 5 - handP.length));
    }

    if(result){
      this.resultOverlay.setVisible(true);
      this.resultText.setText(result);
      this.resultSub.setText(uiText('点击「关闭」返回大厅。', 'Click Close to return to the lobby.'));
    } else {
      this.resultOverlay.setVisible(false);
    }
  }

  lobbyCardAt(mx,my){
    const list = this.lobbyCards || [];
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      if (mx >= it.x - 0.5 && mx <= it.x + it.w + 0.5 && my >= it.y - 0.5 && my <= it.y + it.h + 0.5) return it;
    }
    return null;
  }
  startLobbyDrag(pointer, obj){
    if (activeGame || (this.settings && this.settings.open) || txBusy) return;
    const item = obj && obj.cardItem;
    if (!item) return;
    this.lobbyDrag = { group:item.group, id:item.id, card:item.card, x:item.x, y:item.y, w:item.w, h:item.h, obj, moved:true };
    this.updateDrag(pointer.x, pointer.y);
  }
  updateDrag(mx,my){
    const d = this.lobbyDrag;
    if (!d) return;
    if (!d.moved) d.moved = true;
    if (!this.dragGhost) this.dragGhost = makeDragGhost(this, d.card, 96, 128);
    this.dragGhost.setVisible(true).setPosition(mx - 48, my - 64);
    this.hoverHighlight.setVisible(false);
    this.tooltipBox.setVisible(false);
    this.tooltipText.setVisible(false);
    const target = this.lobbyCardAt(mx,my);
    if (target && target.id !== d.id) {
      this.dropHighlight.setPosition(target.x, target.y).setSize(target.w, target.h).setVisible(true);
    } else if (this.teamArea && mx >= this.teamArea.x && mx <= this.teamArea.x + this.teamArea.w && my >= this.teamArea.y && my <= this.teamArea.y + this.teamArea.h) {
      this.dropHighlight.setPosition(this.teamArea.x, this.teamArea.y).setSize(this.teamArea.w, this.teamArea.h).setVisible(true);
    } else {
      this.dropHighlight.setVisible(false);
    }
  }
  endLobbyDrag(mx,my){
    const d = this.lobbyDrag;
    this.lobbyDrag = null;
    if (this.dragGhost) this.dragGhost.setVisible(false);
    this.dropHighlight.setVisible(false);
    if (!d || !d.moved) return;
    const target = this.lobbyCardAt(mx,my);
    const next = computeLobbyDrop(d, target ? { id:String(target.card.id), group:target.group } : null);
    if (!next) { this.updateLobbyHover(mx,my); return; }
    syncLobbyDraft(next.team, next.others);
    lastPvpStateKey = pvpStateKey(window.tt3kPvpState);
    newPvpMatch();
    this.refresh();
    txMessage = uiText('已调整队伍（' + next.team.length + '/5），满 5 张时可点击「设置队伍」上链。', 'Team updated (' + next.team.length + '/5); click Set Team when you have 5 cards.');
    this.updateLobbyHover(mx,my);
  }
  updateLobbyHover(mx,my){
    if (activeGame || (this.settings && this.settings.open) || this.lobbyDrag) {
      this.hoverHighlight.setVisible(false);
      this.tooltipBox.setVisible(false);
      this.tooltipText.setVisible(false);
      return;
    }
    const item = this.lobbyCardAt(mx,my);
    if (!item) {
      this.hoverHighlight.setVisible(false);
      this.tooltipBox.setVisible(false);
      this.tooltipText.setVisible(false);
      return;
    }
    const c = item.card;
    this.hoverHighlight.setPosition(item.x, item.y).setSize(item.w, item.h).setVisible(true);
    const stats = uiText('上','U') + c.top + ' ' + uiText('右','R') + c.right + ' ' + uiText('下','D') + c.bottom + ' ' + uiText('左','L') + c.left;
    const lock = (c.locked_by !== null && c.locked_by !== undefined) ? ('\n' + uiText('锁定：','Locked: ') + shortAddr(c.locked_by)) : '';
    this.tooltipText.setText('#' + c.id + ' ' + cardDisplayName(c) + ' Lv' + c.level + '\n' + stats + lock);
    const tw = this.tooltipText.width + 16, th = this.tooltipText.height + 12;
    const tx = Math.max(8, Math.min(W - tw - 8, mx + 16));
    const ty = Math.max(8, Math.min(H - th - 8, my + 16));
    this.tooltipBox.setPosition(tx, ty).setSize(tw, th).setVisible(true);
    this.tooltipText.setPosition(tx + 8, ty + 6).setVisible(true);
  }

  onPointerDown(mx,my){
    if(!activeGame || this.settings && this.settings.open || txBusy) return;
    if(readonly && turn!=='player') return;
    if(!readonly && turn!=='player') return;
    const n = handP.length;
    if(n>0){
      const m = handMetrics(n, W - 24, HAND_W);
      const x0 = W/2 - (n*m.step-6)/2;
      const hy = H - m.h - 35;
      if(my>=hy && my<=hy+m.h){
        for(let i=0;i<n;i++){
          const x = x0 + i*m.step;
          if(mx>=x && mx<=x+m.w){ selected = (selected===i)? null : i; this.refresh(); return; }
        }
      }
    }
    if(selected!==null){
      const ci = cellAt(mx,my);
      if(ci!==null && !board[ci]){
        if(activeGame && readonly){
          const card = handP[selected];
          if(card) submitOnchainMove(card.id, ci);
        } else {
          const ok = placeCard('player', selected, ci);
          if(ok && handA.length > 0 && turn !== 'over'){ turn='ai'; aiTimer=0.8; }
        }
        this.refresh();
      }
    }
  }

  refresh(){
    this.selCellHl.forEach(c=>c.destroy()); this.selCellHl=[];
    this.groupLabels.forEach(c=>c.destroy()); this.groupLabels=[];

    for(let i=0;i<9;i++){
      if(this.boardCards[i]){ this.boardCards[i].destroy(); this.boardCards[i]=null; }
      this.overlayRefs[i]=null;
    }
    this.hoverHighlight.setVisible(false);
    this.dropHighlight.setVisible(false);
    this.tooltipBox.setVisible(false);
    this.tooltipText.setVisible(false);
    this.lobbyDrag = null;
    if (this.dragGhost) this.dragGhost.setVisible(false);
    if(!activeGame){
      this.cellBg.forEach(c=>c.setVisible(false));
      this.playerHandC.forEach(c=>c.destroy()); this.playerHandC=[];
      this.aiHandC.forEach(c=>c.destroy()); this.aiHandC=[];
      this.lobbyCards = [];
      this.teamArea = null;
      this.otherArea = null;
      const labelH = 28, gap = 48;
      const tm = handMetrics(Math.max(1, teamCards.length), W - 40, HAND_W);
      const om = handMetrics(Math.max(1, otherCards.length), W - 40, HAND_W);
      const totalH = (teamCards.length ? labelH + tm.h : 0) + (otherCards.length ? labelH + om.h : 0) + gap;
      let y = Math.max(130, Math.floor((H - totalH) / 2));
      const drawGroup = (title, list, m, owner) => {
        const label = this.add.text(20, y, title, {fontSize:'16px', color: owner === 'team' ? '#9db8ff' : '#e0c080', fontFamily:FONT});
        this.groupLabels.push(label);
        y += labelH;
        const total = list.length * m.step - 6;
        const x0 = W/2 - total/2;
        if (owner === 'team') this.teamArea = { x: x0 - 8, y: y - 6, w: total + 16, h: m.h + 12 };
        else this.otherArea = { x: x0 - 8, y: y - 6, w: total + 16, h: m.h + 12 };
        for(let i=0;i<list.length;i++){
          const cx = x0 + i*m.step;
          const cont = makeCard(this, list[i], owner, cx, y, m.w, m.h);
          const item = { group: owner, id: String(list[i].id), card: list[i], x: cx, y, w: m.w, h: m.h, obj: cont };
          cont.cardItem = item;
          cont.setSize(m.w, m.h);
          const hit = new Phaser.Geom.Rectangle(cont.displayOriginX - 0.5, cont.displayOriginY - 0.5, m.w + 1, m.h + 1);
          cont.setInteractive(hit, Phaser.Geom.Rectangle.Contains);
          this.input.setDraggable(cont);
          this.playerHandC.push(cont);
          this.lobbyCards.push(item);
        }
        y += m.h + gap;
      };
      if(teamCards.length) drawGroup(uiText('队伍 Team (' + teamCards.length + ')', 'Team (' + teamCards.length + ')'), teamCards, tm, 'team');
      if(otherCards.length) drawGroup(uiText('其他 Others (' + otherCards.length + ')', 'Others (' + otherCards.length + ')'), otherCards, om, 'others');
      const teamLen = currentTeamIds().length;
      const noCards = !teamCards.length && !otherCards.length;
      const canMint = noCards && mintAvailable();
      this.mintBtn.setVisible(canMint);
      this.mintTxt.setVisible(canMint);
      this.setTeamEnabled = !noCards && teamLen === 5 && setTeamAvailable() && !txBusy;
      styleButton(this.setTeamBtn, this.setTeamEnabled);
      this.setTeamTxt.setText(this.setTeamEnabled
        ? uiText('设置队伍 (5/5)', 'Set Team (5/5)')
        : uiText('设置队伍 · 需 5 张 (' + teamLen + '/5)', 'Set Team · need 5 (' + teamLen + '/5)'));
      this.setTeamTxt.setColor(this.setTeamEnabled ? '#ffe9a8' : '#9aa69a');
      this.setTeamBtn.setVisible(!noCards);
      this.setTeamTxt.setVisible(!noCards);
      return;
    }
    this.setTeamBtn.setVisible(false);
    this.setTeamTxt.setVisible(false);
    this.cellBg.forEach(c=>c.setVisible(true));
    for(let i=0;i<9;i++){
      const c = board[i];
      if(c){
        const r = cellRect(i);
        const cont = makeCard(this, c.card, c.colorOwner || c.owner, r.x, r.y, CELL_W, CELL_H);
        const ov = this.add.rectangle(r.x,r.y,CELL_W,CELL_H,0xffffff).setOrigin(0,0).setAlpha(c.flash/0.6*0.8);
        cont.add(ov);
        this.overlayRefs[i]=ov;
        this.boardCards[i]=cont;
      }
    }
    if(turn==='player'){
      for(let i=0;i<9;i++){
        if(!board[i]){
          const r = cellRect(i);
          const hl = this.add.rectangle(r.x+2, r.y+2, r.w-4, r.h-4, 0xffff33, selected!==null ? 0.26 : 0.12)
            .setStrokeStyle(selected!==null ? 3 : 2, 0xffff33, selected!==null ? 0.95 : 0.65)
            .setOrigin(0,0);
          this.selCellHl.push(hl);
        }
      }
    }
    this.playerHandC.forEach(c=>c.destroy());
    this.playerHandC=[];
    const pn = handP.length;
    if(pn>0){
      const m = handMetrics(pn, W - 24, HAND_W);
      const x0 = W/2 - (pn*m.step-6)/2;
      const hy = H - m.h - 35;
      for(let i=0;i<pn;i++){
        const x = x0 + i*m.step;
        const cont = makeCard(this, handP[i], pvpMyAddr || 'player', x, hy, m.w, m.h);
        if(selected===i){
          const hl = this.add.rectangle(-4, -4, m.w+8, m.h+8, 0xffff33, 0.25).setStrokeStyle(3, 0xffff33).setOrigin(0,0);
          cont.add(hl);
        }
        this.playerHandC.push(cont);
      }
    }
    this.aiHandC.forEach(c=>c.destroy());
    this.aiHandC=[];
    const an = handA.length;
    if(an>0){
      const avail = MOBILE ? (W - 24) : (this.walletHud ? (W - 436) : (W - 24));
      const m = handMetrics(an, avail, HAND_W);
      const total = an*m.step - 6;
      let x0;
      if(MOBILE){
        x0 = W/2 - total/2;
      } else if(this.walletHud){
        const left = 424;
        x0 = left + Math.max(0, (W - left - 12 - total) / 2);
      } else {
        x0 = W/2 - total/2;
      }
      const ay = MOBILE ? (this.walletHud ? 62 : 30) : 28;
      for(let i=0;i<an;i++){
        const x = x0 + i*m.step;
        const cont = makeCard(this, handA[i], pvpOppAddr || 'ai', x, ay, m.w, m.h);
        this.aiHandC.push(cont);
      }
    }
  }
}

const ADDR_COLORS = [
  { border: 0x4a8fe7, panel: 0x14243a },
  { border: 0xd24a4a, panel: 0x3a1414 },
  { border: 0xc99b43, panel: 0x332913 },
  { border: 0x4ab872, panel: 0x143322 }
];
const OWNER_COLORS = {
  ai: { border: 0xd24a4a, panel: 0x3a1414 },
  player: { border: 0x4a8fe7, panel: 0x14243a },
  team: { border: 0x4a8fe7, panel: 0x14243a },
  others: { border: 0xc99b43, panel: 0x332913 }
};
function shortAddr(addr){
  const a = String(addr || '');
  return a.length >= 12 ? (a.slice(2, 6) + '…' + a.slice(-4)) : (a || '?');
}
function hexColor(n){ return '#' + Number(n).toString(16).padStart(6, '0'); }
function paletteForAddr(addr){
  const a = String(addr || '').toLowerCase();
  if (a === '0xa3f7fa88834a74593e4c46cb86646e069879a718') return ADDR_COLORS[0];
  if (a === '0x3a72a28237a9c228d82da50d5de521707787f5f8') return ADDR_COLORS[1];
  let h = 0;
  for (let i = 0; i < a.length; i++) h = (h * 31 + a.charCodeAt(i)) >>> 0;
  return ADDR_COLORS[h % ADDR_COLORS.length];
}
function makeCard(scene, card, owner, x, y, w, h){
  if(!card) card = {name:'?',top:0,left:0,right:0,bottom:0,level:0};
  const cont = scene.add.container(x,y);
  const col = OWNER_COLORS[owner] || paletteForAddr(owner);
  const body = scene.add.rectangle(0,0,w,h,0x050608).setOrigin(0,0);
  const inner = scene.add.rectangle(4,4,w-8,h-8,col.border).setOrigin(0,0);
  const panelX = 9, panelY = Math.floor(h*0.24), panelW = w-18, panelH = Math.floor(h*0.55);
  const panel = scene.add.rectangle(panelX, panelY, panelW, panelH, col.panel).setOrigin(0,0);
  cont.add([body,inner,panel]);

  const file = CHAR_FILE[card.name] || (CHAR_ATLAS_CELLS[card.name] ? card.name : null);
  const atlasCell = file && CHAR_ATLAS_CELLS[file];
  if (atlasCell && scene.textures.exists('char_atlas')) {
    const frameName = 'char_' + file;
    const atlasTex = scene.textures.get('char_atlas');
    if (!atlasTex.has(frameName)) {
      atlasTex.add(frameName, 0, atlasCell.x, atlasCell.y, CHAR_ATLAS_CELL, CHAR_ATLAS_CELL);
    }
    const portrait = scene.add.image(panelX + panelW/2, panelY + panelH/2, 'char_atlas', frameName);
    const cover = Math.max(panelW / CHAR_ATLAS_CELL, panelH / CHAR_ATLAS_CELL);
    portrait.setScale(cover);
    portrait.setAlpha(0.95);
    const maskG = scene.make.graphics({x:0, y:0, add:false});
    maskG.fillStyle(0xffffff);
    maskG.fillRect(x + panelX, y + panelY, panelW, panelH);
    portrait.setMask(maskG.createGeometryMask());
    cont.add(portrait);
  }

  const displayName = cardDisplayName(card);
  const nameSize = Math.max(9, Math.round(w * 0.13));
  const numSize = Math.max(12, Math.round(w * 0.19));
  const lvlSize = Math.max(9, Math.round(w * 0.11));
  const name = scene.add.text(5,3, displayName, {fontSize:nameSize+'px',color:'#fff',fontFamily:FONT}).setOrigin(0,0);
  const numStyle = {fontSize:numSize+'px',color:'#fff399',fontFamily:FONT,stroke:'#000000',strokeThickness:3};
  const topT = scene.add.text(Math.floor(w/2), 0, numText(card.top), numStyle).setOrigin(0.5,0);
  const leftT = scene.add.text(0, Math.floor(h/2), numText(card.left), numStyle).setOrigin(0,0.5);
  const rightT = scene.add.text(w, Math.floor(h/2), numText(card.right), numStyle).setOrigin(1,0.5);
  const bottomT = scene.add.text(Math.floor(w/2), h, numText(card.bottom), numStyle).setOrigin(0.5,1);
  const lvl = scene.add.text(5, h - Math.round(h * 0.16), 'Lv'+card.level, {fontSize:lvlSize+'px',color:'#b0bcb0',fontFamily:FONT}).setOrigin(0,0);
  cont.add([name,topT,leftT,rightT,bottomT,lvl]);
  return cont;
}

const config = {
  type: Phaser.AUTO,
  width: W, height: H,
  parent: 'game',
  transparent: true,
  scale: { mode: MOBILE ? Phaser.Scale.HEIGHT_CONTROLS_WIDTH : Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [PvpScene]
};
new Phaser.Game(config);
