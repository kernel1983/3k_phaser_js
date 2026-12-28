function isMobile(){ return (typeof window !== 'undefined') && (window.matchMedia ? (window.matchMedia('(max-width: 768px)').matches || window.matchMedia('(pointer: coarse)').matches) : (window.innerWidth < 768)); }
const MOBILE = isMobile();
const W = MOBILE ? 720 : 1000;
const H = MOBILE ? 1280 : 760;
const CELL_W = MOBILE ? 150 : 100;
const CELL_H = MOBILE ? 200 : 133;
const GAP = MOBILE ? 12 : 10;
const BOARD_X = MOBILE ? (W - (3*CELL_W + 2*GAP)) / 2 : (W - (3*CELL_W + 2*GAP)) / 2;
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

const DIRS = [
  { dx:0, dy:-1, side:'top' },
  { dx:-1, dy:0, side:'left' },
  { dx:1, dy:0, side:'right' },
  { dx:0, dy:1, side:'bottom' }
];
const OPP = { top:'bottom', left:'right', right:'left', bottom:'top' };

let G = null;
let tutorial = null; // {step,msg,msg2,hintCell,hintHand,targetCell,done}
const DEBUG = (()=>{
  try { return !!(window.DEBUG_MODE || new URLSearchParams(window.location.search).has('debug')); }
  catch(e){ return false; }
})();
const LANG_KEY = 'tt3k_lang';
let lang = (()=>{ try { const v = localStorage.getItem(LANG_KEY); return (v==='zh'||v==='en') ? v : null; } catch(e){ return null; } })();
let langChoosing = !lang;
let introEnglish = false;
function saveLang(v){ lang = (v==='en'?'en':'zh'); langChoosing = false; try { localStorage.setItem(LANG_KEY, lang); } catch(e){} refreshWalletHuds(); }
function isEnglish(){ const en = (lang === 'en'); return introEnglish ? !en : en; }
function uiText(zh, en){ return isEnglish() ? en : zh; }

// Wallet / gas HUD (shown when the page supplies window.tt3kAuth)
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
let board = [];
let handP = [], handA = [];
let turn = 'player';
let selected = null;
let aiTimer = 0;
function sideValue(card, side, cellIdx){ return card[side]; }

function stripLevelLabel(s){
  return String(s || '').replace(/^第\d+大关[：:]\s*/, '').replace(/^第\d+小关[：:]\s*/, '');
}
function defaultG(){ return { big:1, small:1, pLevels:{ '刘备':3, '关羽':3, '张飞':3 } }; }
const SAVE_KEY = 'tt3k_save';
function loadGame(){
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return migrateG(parsed);
  } catch(e) { return null; }
}
function saveGame(){
  if (!G) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch(e){}
}
function clearSave(){
  try { localStorage.removeItem(SAVE_KEY); } catch(e){}
}
function migrateG(raw){
  if(!raw) return defaultG();
  if(typeof raw.big !== 'number') raw.big = 1;
  if(typeof raw.big !== 'number') raw.big = 1;
  if(typeof raw.small !== 'number') raw.small = 1;
  if(!raw.pLevels) raw.pLevels = { '刘备':1, '关羽':1, '张飞':1 };
  return raw;
}
function cardLevel(name){
  if(name==='刘备'||name==='关羽'||name==='张飞') return G.pLevels[name];
  return (typeof GENERAL_LEVEL !== 'undefined' && GENERAL_LEVEL[name]) || 1;
}
function cardAt(name, level){
  const lvl = Math.max(1, Math.min(10, Number(level) || 1));
  const pack = currentPack();
  const rows = pack && pack.cardStats && pack.cardStats[name];
  const source = rows && rows[String(lvl)];
  if (source) return { ...source };
  let hash = 7;
  for (const ch of String(name)) hash = (hash * 131 + ch.charCodeAt(0)) % 1000003;
  const base = 2 + (hash % 4) + Math.floor(lvl / 2);
  const side = seed => Math.max(1, Math.min(10, base + (Math.floor(hash / seed) % 3) - 1));
  return { name, level:lvl, top:side(1), left:side(7), right:side(13), bottom:side(29), element:'None' };
}
function rosterCard(entry){
  return (entry && typeof entry === 'object' && !Array.isArray(entry))
    ? { name:entry.name, level:entry.level }
    : { name:entry, level:undefined };
}
function enemyLevel(){ return 1; }
function updateWindowTitle(sceneName){
  if (sceneName === 'GameScene' && G) {
    document.title = '三国九州 - ' +  G.big + '-' + G.small + '关卡';
  } else {
    document.title = '三国九州';
  }
}

function currentPack(){
  const id = G && Number(G.big) || 1;
  return window.LEVEL_PACKS && window.LEVEL_PACKS[id] || null;
}

function levelConfig(small){
  const pack = currentPack();
  if (!pack || !Array.isArray(pack.smalls)) return null;
  return pack.smalls[(Number(small) || 1) - 1] || null;
}

function loadLevelPack(big, onLoad){
  const id = Number(big) || 1;
  if (window.LEVEL_PACKS && window.LEVEL_PACKS[id]) {
    if (onLoad) onLoad(window.LEVEL_PACKS[id]);
    return;
  }
  Promise.all([
    fetch(`levels/level${id}.json`).then(response=>{
      if (!response.ok) throw new Error(`level${id}.json: HTTP ${response.status}`);
      return response.json();
    }),
    fetch('levels/card_stats.json').then(response=>{
      if (!response.ok) throw new Error(`card_stats.json: HTTP ${response.status}`);
      return response.json();
    })
  ])
    .then(([data, cardStats])=>{
      if (!data || !Array.isArray(data.stages)) throw new Error(`Invalid level${id}.json`);
      const firstStory = data.stages.findIndex(stage=>stage.type !== 'battle' && stage.enemies === undefined);
      const storyStage = firstStory >= 0 ? data.stages[firstStory] : null;
      const battles = data.stages.filter(stage=>stage.type === 'battle' || (!stage.type && Array.isArray(stage.enemies)));
      const pack = {
        big: data.big || id,
        title: data.title || `第${id}大关`,
        cardStats,
        story: storyStage ? (storyStage.lines || []).join('\n') : '',
        storyImage: storyStage && (storyStage.image || storyStage.background || storyStage.bg),
        smalls: battles.map(stage=>({
          sub: stage.sub || '',
          player: stage.player,
          enemies: stage.enemies || [],
          enemyStats: stage.enemyStats,
          female: stage.female,
          bgm: stage.bgm,
          bgms: stage.bgms
        }))
      };
      window.LEVEL_PACKS = window.LEVEL_PACKS || {};
      window.LEVEL_PACKS[id] = pack;
      if (onLoad) onLoad(pack);
    })
    .catch(error=>console.error(`Failed to load levels/level${id}.json:`, error));
}

function isTutorialBattle(){
  return !!(G && G.big === 1 && G.small === 1 && !G.tutorial1Done);
}

function tutorialSuggestedMove(){
  if (!tutorial) return null;
  if (tutorial.targetCell !== null && tutorial.targetCell !== undefined) {
    const tc = tutorial.targetCell;
    if (!board[tc]) {
      const tcol = tc % 3, trow = Math.floor(tc / 3);
      let best = null;
      for (let hi=0; hi<handP.length; hi++){
        const card = handP[hi];
        for (const d of DIRS){
          const nc=tcol+d.dx, nr=trow+d.dy;
          if (nc<0||nc>2||nr<0||nr>2) continue;
          const ni = nr*3+nc;
          const occ = board[ni];
          if (occ && occ.owner==='ai'){
            if (sideValue(card, d.side, tc) > sideValue(occ.card, OPP[d.side], ni)) {
              best = {hand: hi, cell: tc, target: ni}; break;
            }
          }
        }
        if (best) return best;
      }
      return {hand: Math.min((tutorial.hintHand||0), Math.max(0, handP.length-1)), cell: tc, target: tutorial.targetCell};
    }
  }
  for (let hi=0; hi<handP.length; hi++){
    const card = handP[hi];
    for (let ci=0; ci<9; ci++){
      if (board[ci]) continue;
      const col=ci%3, row=Math.floor(ci/3);
      for (const d of DIRS){
        const nc=col+d.dx, nr=row+d.dy;
        if (nc<0||nc>2||nr<0||nr>2) continue;
        const ni=nr*3+nc;
        const occ = board[ni];
        if (occ && occ.owner==='ai' && sideValue(card,d.side,ci) > sideValue(occ.card,OPP[d.side],ni)) {
          return {hand:hi, cell:ci, target:ni};
        }
      }
    }
  }
  return null;
}

function tutorialStart(){
  tutorial = {
    step: 1,
    msg: '教学：你先出牌。先点下方发光的手牌，再点棋盘上发光的格子出牌。',
    msg2: '第1步：把第一张牌放到中间格子，熟悉出牌方式。接着 AI 会出牌，我们再学翻转。',
    hintCell: 4,
    hintHand: 0,
    targetCell: null,
    flipped: false,
    done: false,
  };
}

function tutorialAiMove(){
  if (!tutorial || tutorial.done || tutorial.step !== 2) return false;
  let playerCell = null;
  for (let i=0;i<9;i++){ if(board[i] && board[i].owner==='player'){ playerCell=i; break; } }
  if (playerCell === null || handA.length === 0) return false;
  const pc = playerCell % 3, pr = Math.floor(playerCell/3);
  const candidates = [];
  for (const d of DIRS){
    const nc=pc+d.dx, nr=pr+d.dy;
    if (nc>=0 && nc<=2 && nr>=0 && nr<=2){
      const ni = nr*3+nc;
      if (!board[ni]) candidates.push(ni);
    }
  }
  const pick = candidates.length ? candidates[0] : null;
  if (pick === null) return false;
  const aiCard = handA[0];
  aiCard.top = 2; aiCard.bottom = 2; aiCard.left = 2; aiCard.right = 2;
  placeCard('ai', 0, pick);
  const sug = tutorialSuggestedMove();
  if (sug){ tutorial.hintHand = sug.hand; tutorial.hintCell = sug.cell; tutorial.targetCell = sug.target; }
  return true;
}


function newMatch(){
  board = new Array(9).fill(null);
  result = null;
  bigClear = null;
  currentCfg = levelConfig(G.small);
  if(!currentCfg){
    // all clear: reset to 1
    G.small = 1;
    currentCfg = levelConfig(1);
  }
  let playerNames = (currentCfg.player && currentCfg.player.length) ? currentCfg.player : ['刘备','关羽','张飞','朱灵','路招'];
  handP = playerNames.map(entry => {
    const {name, level} = rosterCard(entry);
    return cardAt(name, level || cardLevel(name));
  });
  handA = currentCfg.enemies.map(entry => {
    const {name, level} = rosterCard(entry);
    const c = cardAt(name, level || cardLevel(name));
    const ov = currentCfg.enemyStats && currentCfg.enemyStats[name];
    if (ov) {
      if (ov.level) c.level = ov.level;
      if (ov.top !== undefined) c.top = ov.top;
      if (ov.bottom !== undefined) c.bottom = ov.bottom;
      if (ov.left !== undefined) c.left = ov.left;
      if (ov.right !== undefined) c.right = ov.right;
    }
    return c;
  });
  turn = 'player';
  selected = null;
  aiTimer = 0;
  result = null;
  tutorial = null;
  if (isTutorialBattle()) {
    tutorialStart();
  }
}

function score(owner){
  let s = 0;
  for(let i=0;i<9;i++){ if(board[i] && board[i].owner===owner) s++; }
  const hand = owner==='player' ? handP : handA;
  return s + hand.length;
}
function checkEnd(){
  let filled = 0;
  for(let i=0;i<9;i++){ if(board[i]) filled++; }
  if(filled === 9){
    const ps = score('player'), as = score('ai');
    if(ps > as) {
      result = '你赢了!  ' + ps + ' : ' + as;
      bigClear = advanceOnWin();
    } else if(ps < as) {
      result = '你输了...  ' + ps + ' : ' + as;
    } else {
      result = '平局  ' + ps + ' : ' + as;
    }
    turn='over';
  }
}

function placeCard(owner, handIdx, cellIdx){
  const hand = owner==='player' ? handP : handA;
  const card = hand[handIdx];
  hand.splice(handIdx, 1);
  board[cellIdx] = { card, owner, flash:0 };
  const col = cellIdx % 3;
  const row = Math.floor(cellIdx / 3);
  let flippedAny = false;
  for(const d of DIRS){
    const nc = col + d.dx, nr = row + d.dy;
    if(nc>=0 && nc<=2 && nr>=0 && nr<=2){
      const ni = nr*3 + nc;
      const occ = board[ni];
      if(occ && occ.owner !== owner){
        const mine = sideValue(card, d.side, cellIdx);
        const theirs = sideValue(occ.card, OPP[d.side], ni);
        if(mine > theirs){ occ.owner = owner; occ.flash = 0.6; flippedAny = true; }
      }
    }
  }
  selected = null;

        // tutorial progression (1-1 only)
  if (tutorial && !tutorial.done) {
    if (tutorial.step === 1 && owner === 'player') {
      tutorial.step = 2;
      tutorial.msg = '很好！你已经学会出牌了。现在轮到 AI 出一张牌。';
      tutorial.msg2 = '下一步我会提示你：把牌放到 AI 牌旁边，用更大的数字把它翻过来。';
      tutorial.hintHand = null;
      tutorial.hintCell = null;
      tutorial.targetCell = null;
    } else if (tutorial.step === 2 && owner === 'ai') {
      const sug = tutorialSuggestedMove();
      tutorial.step = 3;
      tutorial.hintHand = sug ? sug.hand : 0;
      tutorial.hintCell = sug ? sug.cell : null;
      tutorial.targetCell = sug ? sug.target : null;
      tutorial.msg = '现在轮到你：把牌放到 AI 牌旁边。';
      tutorial.msg2 = '规则：接触的那一侧，你的数字比 AI 大，就会翻转它的牌面颜色。';
    } else if (tutorial.step === 3 && owner === 'player') {
      if (flippedAny) {
        tutorial.step = 4;
        tutorial.flipped = true;
        tutorial.msg = '翻转成功！你贴着 AI 牌的那一侧数字更大，所以它变成了你的颜色。';
        tutorial.msg2 = '教学完成：出牌后比较相邻数字，大的一方翻转对方。继续出牌吧！';
        if (G) { G.tutorial1Done = true; saveGame(); }
        tutorial.done = true;
      } else {
        tutorial.msg = '这一步没有翻转。把手牌放到 AI 牌旁边，并让接触的一侧数字更大。';
        tutorial.msg2 = '提示：看黄色高亮的格子和手牌。';
        const sug = tutorialSuggestedMove();
        if (sug) { tutorial.hintHand = sug.hand; tutorial.hintCell = sug.cell; tutorial.targetCell = sug.target; }
      }
    }
  }

  checkEnd();
  return turn !== 'over';
}

function aiMove(){
  if (tutorial && !tutorial.done && tutorial.step === 2){
    if (tutorialAiMove()) return;
  }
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
              if(sideValue(card,d.side,ci) > sideValue(occ.card,OPP[d.side],ni)) flips++;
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
            else if(occ && sideValue(occ.card,OPP[d.side],ni) >= sideValue(card,d.side,ci)) defended++;
          }
        }
        const s = flips*100 + defended*8 + Math.floor(Math.random()*9);
        if(bestScore===null || s>bestScore){ bestScore=s; best={hi,ci}; }
      }
    }
  }
  if(best){ placeCard('ai', best.hi, best.ci); }
}

function numText(v){ return v>=10 ? 'A' : String(v); }
function cellRect(i){ const col=i%3, row=Math.floor(i/3); return { x:BOARD_X+col*(CELL_W+GAP), y:BOARD_Y+row*(CELL_H+GAP), w:CELL_W, h:CELL_H }; }
function cellAt(mx,my){ for(let i=0;i<9;i++){ const r=cellRect(i); if(mx>=r.x&&mx<=r.x+r.w&&my>=r.y&&my<=r.y+r.h) return i;} return null; }

function advanceOnWin(){
  const pack = currentPack();
  const max = (pack && pack.smalls.length) || 1;
  if(G.small < max){
    G.small = G.small + 1;
    saveGame();
    return null;
  }
  const clearedBig = G.big || 1;
  const clearedTitle = (pack && pack.title) || ('第' + clearedBig + '大关');
  for(const k in G.pLevels){ G.pLevels[k] = Math.min(10, G.pLevels[k]+1); }
  if(window.LEVEL_PACKS && window.LEVEL_PACKS[G.big+1]){
    G.big = G.big + 1;
    G.small = 1;
    saveGame();
    return { clearedBig, clearedTitle, nextBig: G.big, finished:false };
  }
  G.small = max;
  saveGame();
  return { clearedBig, clearedTitle, nextBig: null, finished:true };
}

// ---- Intro Scene ----

class StoryScene extends Phaser.Scene {
  constructor(){ super('StoryScene'); }
  preload(){
    const pack = currentPack() || {};
    if (pack.storyImage) this.load.image('storyImg', pack.storyImage);
    this.load.on('loaderror', ()=>{});
  }
  create(){
    introEnglish = false;
    updateWindowTitle('StoryScene');
    this.sound.stopByKey('introBgm');
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
    const pack = currentPack() || {};
    const hasImg = !!(pack.storyImage && this.textures.exists('storyImg'));
    const panelW = Math.min(900, W-40);
    const panelH = hasImg ? (MOBILE ? 720 : 580) : 400;
    const panelTop = H/2 - panelH/2;
    const panel = this.add.rectangle(W/2, H/2, panelW, panelH, 0x000000, 0.6).setOrigin(0.5,0.5).setStrokeStyle(2, 0x9cf);
    const title = this.add.text(W/2, panelTop + 20, '剧情介绍', {fontSize:'28px',color:'#9cf',fontFamily:FONT}).setOrigin(0.5,0);
    this.settings = addSettingsButton(this, W-60, 40);
    let textY = H/2 - 20;
    if (hasImg) {
      const imgW = Math.min(560, panelW - 80);
      const img = this.add.image(W/2, panelTop + 46, 'storyImg').setOrigin(0.5, 0);
      img.setDisplaySize(imgW, imgW * (img.height / img.width));
      textY = panelTop + 46 + img.displayHeight + 16;
    }
    const text = pack.story || '';
    const t = this.add.text(W/2, textY, text, {fontSize:(MOBILE?'20px':'22px'),color:'#fff',fontFamily:FONT, align:'center', wordWrap:{width:Math.min(820,panelW-80)}, lineSpacing:8}).setOrigin(0.5,0);
    const btnY = panelTop + panelH - 40;
    const btn = styleButton(this.add.rectangle(W/2, btnY, 160, 46, BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    const bt = this.add.text(W/2, btnY, '继续', {fontSize:'20px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    bindButtonHover(btn);
    btn.on('pointerdown',()=>{
      if(!G){ G=defaultG(); saveGame(); }
      this.scene.start('GameScene');
    });
  }
}


class SelectionScene extends Phaser.Scene {
  constructor(){ super('SelectionScene'); }
  create(){
    introEnglish = false;
    updateWindowTitle('SelectionScene');
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
    const panel = this.add.rectangle(W/2, H/2, Math.min(920,W-40), 520, 0x000000, 0.65).setOrigin(0.5,0.5).setStrokeStyle(2,0x9cf);
    this.add.text(W/2, H/2-220, '选择两位曹方将领', {fontSize:'28px',color:'#9cf',fontFamily:FONT}).setOrigin(0.5,0);
    this.settings = addSettingsButton(this, W-60, 40);
    const cao = ['典韦','许褚','夏侯惇','夏侯渊','李典','乐进','于禁','曹洪','曹仁'];
    this.selected = [];
    this.btns = [];
    const step = MOBILE ? 64 : 70;
    let x0 = W/2 - (cao.length-1)*step/2;
    for(let i=0;i<cao.length;i++){
      const x = x0 + i*step;
      const y = H/2 - 60;
      const btn = styleButton(this.add.rectangle(x, y, 60, 80, BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
      const txt = this.add.text(x, y, cao[i], {fontSize:'14px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
      btn._name = cao[i]; btn._txt = txt;
      bindButtonHover(btn, ()=>this.selected.indexOf(btn._name) >= 0);
      btn.on('pointerdown', ()=>this.toggle(btn));
      this.btns.push(btn);
    }
    const confirm = styleButton(this.add.rectangle(W/2, H/2+180, 180, 46, BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    bindButtonHover(confirm);
    const ctext = this.add.text(W/2, H/2+180, '确认出战', {fontSize:'20px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    confirm.on('pointerdown', ()=>{
      if(this.selected.length !== 2) return;
      if(!G) G=defaultG();
      G.selectedCao = this.selected.slice();
      saveGame();
      this.scene.start('GameScene');
    });
    this.statusText = this.add.text(W/2, H/2+120, '已选 0 / 2', {fontSize:'18px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0);
  }
  toggle(btn){
    const idx = this.selected.indexOf(btn._name);
    if(idx >= 0){ this.selected.splice(idx,1); styleButton(btn, false); }
    else {
      if(this.selected.length >= 2) return;
      this.selected.push(btn._name); styleButton(btn, true);
    }
    this.statusText.setText('已选 ' + this.selected.length + ' / 2');
  }
}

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
  const syncFullscreen = ()=>fsTxt.setText((document.fullscreenElement || document.webkitFullscreenElement) ? uiText('退出全屏','Exit Fullscreen') : uiText('进入全屏','Enter Fullscreen'));
  const syncLang = ()=>{
    styleButton(zhBtn, lang !== 'en');
    styleButton(enBtn, lang === 'en');
    title.setText(uiText('设定','Settings'));
    volLabel.setText(uiText('音量','Volume'));
    langTitle.setText(uiText('语言','Language'));
    fsTxt.setText((document.fullscreenElement || document.webkitFullscreenElement) ? uiText('退出全屏','Exit Fullscreen') : uiText('进入全屏','Enter Fullscreen'));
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
  const chooseLang = (v)=>{ introEnglish = false; saveLang(v); syncLang(); if (onLanguageChange) onLanguageChange(); };
  zhBtn.on('pointerdown',(p,lx,ly,ev)=>{ stop(p,lx,ly,ev); chooseLang('zh'); });
  enBtn.on('pointerdown',(p,lx,ly,ev)=>{ stop(p,lx,ly,ev); chooseLang('en'); });
  fsBtn.on('pointerdown',(p,lx,ly,ev)=>{ stop(p,lx,ly,ev); toggleFullscreen(); state.close(); });
  closeBtn.on('pointerdown',(p,lx,ly,ev)=>{ stop(p,lx,ly,ev); state.close(); });
  return state;
}

class IntroScene extends Phaser.Scene {
  constructor(){ super('IntroScene'); }
  preload(){
    this.load.audio('introBgm','bgm/intro.ogg');
    if (!this.textures.exists('char_atlas')) this.load.image('char_atlas', 'char_atlas.png');
    this.load.on('loaderror', (fileObj)=>{ /* ignore missing audio/image */ });
  }
  create(){
    introEnglish = false;
    updateWindowTitle('IntroScene');
    addWalletHud(this);
    if (this.cache.audio.exists('introBgm')) {
      this.bgm = this.sound.add('introBgm', { loop: true, volume: 1 });
      try { this.bgm.play(); } catch(e){}
      this.input.once('pointerdown', ()=>{ if(this.bgm && !this.bgm.isPlaying) this.bgm.play(); });
    }
    //this.cameras.main.setBackgroundColor('#0b140d');
    //const bg = this.add.image(W/2, H/2, 'introBg');
    //bg.setDisplaySize(W, H);
    //const g = this.add.graphics(); g.fillStyle(0x000000,0.35); g.fillRect(0,0,W,H);
    this.introTexts = [];
    this.registerIntroText = (obj, zh, en)=>{ this.introTexts.push({obj, zh, en}); return obj; };
    const title = this.add.text(W/2, 112, uiText('三国九州','Three Kingdoms: Nine States'), {
      fontSize: MOBILE ? '54px' : '58px',
      color: '#f7dc91',
      fontFamily: '"Microsoft YaHei","SimHei","Noto Serif CJK SC",serif',
      fontStyle: 'bold',
      stroke: '#46230d',
      strokeThickness: 8,
      shadow: { offsetX: 0, offsetY: 5, color: '#160d08', blur: 10, fill: true }
    }).setOrigin(0.5,0);
    title.setTint(0xffe7a3, 0xd5a94c, 0xffe7a3, 0xd5a94c);
    this.registerIntroText(title, '三国九州', 'Three Kingdoms: Nine States');
    const muteBtn = styleButton(this.add.rectangle(W-60, 90, 90, 30, BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    const muteTxt = this.add.text(W-60, 90, '', {fontSize:'14px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    const refreshMuteTxt = ()=>muteTxt.setText(masterVolume <= 0 ? uiText('取消静音','Unmute') : uiText('静音','Mute'));
    refreshMuteTxt();
    muteBtn.on('pointerdown', ()=>{ toggleMute(this); refreshMuteTxt(); });
    this.settings = addSettingsButton(this, W-60, 40, refreshMuteTxt, ()=>this.refreshIntroLanguage());

    // First-run language chooser: shown until a language is saved.
    this.langOverlay = this.add.container(0,0).setDepth(330).setVisible(langChoosing);
    const lgBg = this.add.rectangle(0,0,W,H,0x000000,0.72).setOrigin(0,0).setInteractive();
    const lgPanel = this.add.rectangle(W/2,H/2,Math.min(560,W-40),280,0x182019,0.96).setStrokeStyle(2,0xf2d16b);
    const lgTitle = this.add.text(W/2,H/2-100,'选择语言 / Language',{fontSize:'26px',color:'#ffe066',fontFamily:FONT}).setOrigin(0.5,0.5);
    const lgZhMsg = this.add.text(W/2,H/2-45,'请选择游戏语言，可在设定中随时更改。',{fontSize:'17px',color:'#ddd',fontFamily:FONT}).setOrigin(0.5,0.5);
    const lgEnMsg = this.add.text(W/2,H/2-15,'Choose your language. You can change it later in Settings.',{fontSize:'16px',color:'#ddd',fontFamily:FONT}).setOrigin(0.5,0.5);
    const lgZhBtn = styleButton(this.add.rectangle(W/2-120,H/2+75,180,50,BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    const lgZhTxt = this.add.text(W/2-120,H/2+75,'中文',{fontSize:'20px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    const lgEnBtn = styleButton(this.add.rectangle(W/2+120,H/2+75,180,50,BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    const lgEnTxt = this.add.text(W/2+120,H/2+75,'English',{fontSize:'20px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    this.langOverlay.add([lgBg,lgPanel,lgTitle,lgZhMsg,lgEnMsg,lgZhBtn,lgZhTxt,lgEnBtn,lgEnTxt]);
    const stopLang = (p,lx,ly,ev)=>{ if(ev) ev.stopPropagation(); };
    lgBg.on('pointerdown', stopLang);
    const pickLang = (v, ev)=>{
      stopLang(null, 0, 0, ev);
      introEnglish = false;
      saveLang(v);
      this.langOverlay.setVisible(false);
      if (this.refreshIntroLanguage) this.refreshIntroLanguage();
    };
    lgZhBtn.on('pointerdown',(p,lx,ly,ev)=>pickLang('zh', ev));
    lgEnBtn.on('pointerdown',(p,lx,ly,ev)=>pickLang('en', ev));
    bindButtonHover(lgZhBtn);
    bindButtonHover(lgEnBtn);

    this.introExitConfirm = false;
    this.introExitOverlay = this.add.container(0,0).setDepth(320).setVisible(false);
    const exBg = this.add.rectangle(0,0,W,H,0x000000,0.65).setOrigin(0,0).setInteractive();
    const exPanel = this.add.rectangle(W/2,H/2,Math.min(520,W-40),250,0x182019,0.96).setStrokeStyle(2,0xf2d16b);
    const exTitle = this.add.text(W/2,H/2-75,uiText('是否退出？','Quit game?'),{fontSize:'24px',color:'#ffe066',fontFamily:FONT}).setOrigin(0.5,0.5);
    const exMsg = this.add.text(W/2,H/2-20,uiText('确认退出将关闭游戏。','This will close the game.'),{fontSize:'16px',color:'#ddd',fontFamily:FONT,align:'center',wordWrap:{width:Math.min(480,W-80)}}).setOrigin(0.5,0.5);
    this.introExitOverlay.add([exBg,exPanel,exTitle,exMsg]);
    this.registerIntroText(exTitle, '是否退出？', 'Quit game?');
    this.registerIntroText(exMsg, '确认退出将关闭游戏。', 'This will close the game.');
    this.btnIntroExitYes = this.makeBtn(W/2-120, H/2+60, '确认退出', ()=>this.doIntroExit(), 'Quit');
    this.btnIntroExitNo = this.makeBtn(W/2+120, H/2+60, '取消', ()=>this.hideIntroExitConfirm(), 'Cancel');
    this.introExitOverlay.add([this.btnIntroExitYes,this.btnIntroExitNo,this.btnIntroExitYes._label,this.btnIntroExitNo._label]);
    exBg.on('pointerdown', (p,lx,ly,ev)=>{ if(ev) ev.stopPropagation(); });

    let y = 320;
    const save = loadGame();
    if(save){
      this.makeBtn(W/2, y, '继续游戏', ()=>{ if(this.bgm) this.bgm.stop(); loadLevelPack(save.big||1, ()=>{ G = save; this.scene.start('GameScene'); }); }, 'Continue');
      y += 70;
    }
    this.makeBtn(W/2, y, '从新开始', ()=>{
      clearSave();
      G = defaultG();
      saveGame();
      loadLevelPack(G.big, ()=>{ if(this.bgm) this.bgm.stop(); this.scene.start('StoryScene'); });
    }, 'New Game');
    this.makeBtn(W/2, y+70, '第二大关 (debug)', ()=>{
      clearSave();
      G = defaultG();
      G.big = 2;
      G.small = 1;
      G.pLevels = { '刘备':4, '关羽':4, '张飞':4 };
      saveGame();
      loadLevelPack(2, ()=>{ if(this.bgm) this.bgm.stop(); this.scene.start('StoryScene'); });
    }, 'Chapter 2 (debug)');

    this.ctrlKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.CTRL);
    this.refreshIntroLanguage = ()=>{
      introEnglish = !!this.ctrlKey.isDown;
      for (const t of this.introTexts) t.obj.setText(uiText(t.zh, t.en));
      refreshMuteTxt();
      refreshWalletHuds();
      if (this.settings && this.settings.refreshLabels) this.settings.refreshLabels();
    };
    this.input.keyboard.on('keydown-CTRL', this.refreshIntroLanguage);
    this.input.keyboard.on('keyup-CTRL', this.refreshIntroLanguage);
    this.input.keyboard.on('keydown', (e)=>{ if(e.key === 'Control') this.refreshIntroLanguage(); });
    this.input.keyboard.on('keyup', (e)=>{ if(e.key === 'Control') this.refreshIntroLanguage(); });
    this.input.keyboard.on('keydown-ESC', ()=>{
      if (langChoosing) return;
      if (this.settings && this.settings.open) { this.settings.close(); return; }
      if (this.introExitConfirm) this.hideIntroExitConfirm();
      else this.showIntroExitConfirm();
    });
    this.refreshIntroLanguage();
  }
  showIntroExitConfirm(){
    if (this.introExitConfirm) return;
    this.introExitConfirm = true;
    this.introExitOverlay.setVisible(true);
  }
  hideIntroExitConfirm(){
    if (!this.introExitConfirm) return;
    this.introExitConfirm = false;
    this.introExitOverlay.setVisible(false);
  }
  doIntroExit(){
    this.hideIntroExitConfirm();
    if (this.bgm) this.bgm.stop();
    try { window.close(); } catch(e){}
    try { window.location.href = 'about:blank'; } catch(e){}
  }
  makeBtn(x,y,label,cb,labelEn){
    const en = labelEn || label;
    const btn = styleButton(this.add.rectangle(x,y,220,50,BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    const t = this.add.text(x,y,uiText(label,en),{fontSize:'20px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    btn._label = t;
    if (this.registerIntroText) this.registerIntroText(t, label, en);
    bindButtonHover(btn);
    btn.on('pointerdown',cb);
    return btn;
  }
}

// ---- Game Scene ----
class GameScene extends Phaser.Scene {
  constructor(){ super('GameScene'); }
  preload(){
    const big = G && Number(G.big) || 1;
    const key = 'levelBg' + big;
    if (!this.textures.exists(key)) this.load.image(key, `levels/level${big}.png`);
  }
  create(){
    introEnglish = false;
    this.sound.stopByKey('introBgm');
    if(!G) { G = defaultG(); saveGame(); }
    updateWindowTitle('GameScene');
    this.cameras.main.setBackgroundColor('#0b140d');
    const bgKey = 'levelBg' + (G && Number(G.big) || 1);
    if (this.textures.exists(bgKey)) {
      this.add.image(W/2, H/2, bgKey).setDisplaySize(W, H).setDepth(-10);
    } else {
      const bg = this.add.graphics().setDepth(-10);
      bg.fillStyle(0x09140c,1); bg.fillRect(0,0,W,H);
    }
    const walletHud = addWalletHud(this);
    const hudOffsetY = walletHud ? 48 : 0;
    this.titleText = this.add.text(20,8+hudOffsetY,'',{fontSize:'16px',color:'#9cf',fontFamily:FONT}).setShadow(0,0,'#666666',4,true,true).setStroke('#666666',2);
    this.scoreAi = this.add.text(MOBILE ? 20 : 40, MOBILE ? 150 : 160,'',{fontSize:'18px',color:'#f44',fontFamily:FONT}).setVisible(!!DEBUG);
    this.scoreP = this.add.text(MOBILE ? W-120 : 880, MOBILE ? H-160 : 610,'',{fontSize:'18px',color:'#459',fontFamily:FONT}).setVisible(!!DEBUG);
        this.hint = this.add.text(20,34+hudOffsetY,'',{fontSize:'16px',color:'#fff',fontFamily:FONT});
    // this.footer = this.add.text(20,H-22,'基本规则：相邻数字大者翻牌 | R = 重新开始 | ESC = 退出确认',{fontSize:'14px',color:'#b0bcb0',fontFamily:FONT});
    // if(MOBILE) this.footer.setVisible(false);

    // tutorial overlay (1-1)
    this.tutorialPanel = this.add.container(0,0).setDepth(120).setVisible(false);
    const tpBg = this.add.rectangle(W/2, 66+hudOffsetY, Math.min(900,W-40)-12, 104, 0x000000, 0.72).setOrigin(0.5,0.5).setStrokeStyle(2, 0xf2d16b);
    this.tutorialTitle = this.add.text(W/2 - Math.min(900,W-40)/2 + 16, 20+hudOffsetY, '新手教学', {fontSize:'18px',color:'#ffe066',fontFamily:FONT}).setOrigin(0,0);
    this.tutorialMsg = this.add.text(W/2 - Math.min(900,W-40)/2 + 16, 46+hudOffsetY, '', {fontSize:'16px',color:'#ffffff',fontFamily:FONT,wordWrap:{width:Math.min(900,W-40)-32}}).setOrigin(0,0);
    this.tutorialMsg2 = this.add.text(W/2 - Math.min(900,W-40)/2 + 16, 70+hudOffsetY, '', {fontSize:'14px',color:'#d8ebff',fontFamily:FONT,wordWrap:{width:Math.min(900,W-40)-32}}).setOrigin(0,0);
    this.tutorialHint = this.add.text(W/2 - Math.min(900,W-40)/2 + 16, 92+hudOffsetY, '', {fontSize:'13px',color:'#f2e08a',fontFamily:FONT,wordWrap:{width:Math.min(900,W-40)-32}}).setOrigin(0,0);
    this.tutorialPanel.add([tpBg,this.tutorialTitle,this.tutorialMsg,this.tutorialMsg2,this.tutorialHint]);
    const dbg = styleButton(this.add.rectangle(W-200, 40, 150, 36, BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    bindButtonHover(dbg);
    const dbt = this.add.text(W-200, 40, '下一关(debug)', {fontSize:'14px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    const muteBtn = styleButton(this.add.rectangle(W-60, 80, 90, 30, BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}));
    const muteTxt = this.add.text(W-60, 80, masterVolume <= 0 ? '取消静音' : '静音', {fontSize:'14px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    const refreshMuteTxt = (v)=>muteTxt.setText(v <= 0 ? '取消静音' : '静音');
    muteBtn.on('pointerdown', ()=>{ toggleMute(this); refreshMuteTxt(masterVolume); });
    this.settings = addSettingsButton(this, W-60, 40, refreshMuteTxt);
    dbg.on('pointerdown', ()=>{
      const pack = currentPack();
      const max = (pack && pack.smalls.length) || 1;
      if(G.small < max) G.small++;
      else if(window.LEVEL_PACKS && window.LEVEL_PACKS[G.big+1]){ G.big++; G.small=1; }
      saveGame();
      newMatch(); this.refresh(); this.resultOverlay.setVisible(false);
    });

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
    this.overlayRefs = new Array(9).fill(null);

    // result overlay
    this.resultOverlay = this.add.container(0,0).setDepth(100).setVisible(false);
    const roBg = this.add.rectangle(0,0,W,H,0x000000,0.6).setOrigin(0,0);
    this.resultText = this.add.text(W/2,H/2-60,'',{fontSize:'24px',color:'#ffe066',fontFamily:FONT}).setOrigin(0.5,0);
    this.resultSub = this.add.text(W/2,H/2-20,'',{fontSize:'16px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0);
    this.resultOverlay.add([roBg,this.resultText,this.resultSub]);

    // buttons
    this.btnRetry = this.makeBtn(W/2, H/2+40, '读取存档重试', ()=>this.doRetry());
    this.btnNext = this.makeBtn(W/2, H/2+40, '进入下一关', ()=>this.doNext());
    this.btnBack = this.makeBtn(W/2, H/2+100, '返回主菜单', ()=>{ if(this.exitConfirm) return; this.scene.start('IntroScene'); });
    this.resultOverlay.add([this.btnRetry,this.btnNext,this.btnBack,this.btnRetry._label,this.btnNext._label,this.btnBack._label]);

    // exit confirmation overlay (above the result overlay)
    this.exitConfirm = false;
    this.exitOverlay = this.add.container(0,0).setDepth(200).setVisible(false);
    const exBg = this.add.rectangle(0,0,W,H,0x000000,0.65).setOrigin(0,0);
    const exPanel = this.add.rectangle(W/2,H/2,Math.min(520,W-40),250,0x182019,0.96).setStrokeStyle(2,0xf2d16b);
    const exTitle = this.add.text(W/2,H/2-75,'是否退出？',{fontSize:'24px',color:'#ffe066',fontFamily:FONT}).setOrigin(0.5,0.5);
    const exMsg = this.add.text(W/2,H/2-20,'确认退出将返回主菜单，当前对局进度不会保存。',{fontSize:'16px',color:'#ddd',fontFamily:FONT,align:'center',wordWrap:{width:Math.min(480,W-80)}}).setOrigin(0.5,0.5);
    this.exitOverlay.add([exBg,exPanel,exTitle,exMsg]);
    this.btnExitYes = this.makeBtn(W/2-120, H/2+60, '确认退出', ()=>this.doExit());
    this.btnExitNo = this.makeBtn(W/2+120, H/2+60, '取消', ()=>this.hideExitConfirm());
    this.exitOverlay.add([this.btnExitYes,this.btnExitNo,this.btnExitYes._label,this.btnExitNo._label]);

    this.input.on('pointerdown', (p)=>this.onPointerDown(p.x,p.y));
    this.input.keyboard.on('keydown-R', ()=>{ if(this.exitConfirm || (this.settings && this.settings.open)) return; newMatch(); updateWindowTitle('GameScene'); this.refresh(); this.resultOverlay.setVisible(false); });
    this.input.keyboard.on('keydown-ESC', ()=>{
      if (this.settings && this.settings.open) { this.settings.close(); return; }
      if (this.exitConfirm) this.hideExitConfirm();
      else this.showExitConfirm();
    });
    this.input.keyboard.on('keydown-N', ()=>{ if(this.exitConfirm || (this.settings && this.settings.open)) return; const pack=currentPack(); const max=(pack&&pack.smalls.length)||1; if(G.small<max) G.small++; else if(window.LEVEL_PACKS&&window.LEVEL_PACKS[G.big+1]){ G.big++; G.small=1;} saveGame(); newMatch(); updateWindowTitle('GameScene'); this.refresh(); this.resultOverlay.setVisible(false); });
    const adjustVolume = (delta)=>{ if(this.settings && this.settings.open){ setMasterVolume(this, masterVolume + delta); this.settings.refresh(); } };
    this.input.keyboard.on('keydown-LEFT', ()=>adjustVolume(-0.1));
    this.input.keyboard.on('keydown-DOWN', ()=>adjustVolume(-0.1));
    this.input.keyboard.on('keydown-RIGHT', ()=>adjustVolume(0.1));
    this.input.keyboard.on('keydown-UP', ()=>adjustVolume(0.1));

    newMatch();
    this.refresh();
  }

  makeBtn(x,y,label,cb){
    const btn = styleButton(this.add.rectangle(x,y,220,50,BTN_FILL).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}).setVisible(false));
    const t = this.add.text(x,y,label,{fontSize:'18px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5).setVisible(false);
    bindButtonHover(btn);
    btn.on('pointerdown',cb);
    // group into container-like by returning both? We'll manage separately
    btn._label = t;
    return btn;
  }

  showBtn(btn, visible){
    btn.setVisible(visible);
    if(btn._label) btn._label.setVisible(visible);
  }

  showExitConfirm(){
    if (this.exitConfirm) return;
    this.exitConfirm = true;
    this.exitOverlay.setVisible(true);
    this.showBtn(this.btnExitYes, true);
    this.showBtn(this.btnExitNo, true);
  }

  hideExitConfirm(){
    if (!this.exitConfirm) return;
    this.exitConfirm = false;
    this.exitOverlay.setVisible(false);
    this.showBtn(this.btnExitYes, false);
    this.showBtn(this.btnExitNo, false);
  }

  doExit(){
    this.hideExitConfirm();
    result = null;
    bigClear = null;
    this.scene.start('IntroScene');
  }

  doRetry(){
    if(this.exitConfirm) return;
    const s = loadGame();
    if(s) G = s;
    newMatch();
    updateWindowTitle('GameScene');
    this.refresh();
    this.resultOverlay.setVisible(false);
  }
  doNext(){
    if(this.exitConfirm) return;
    if(!result || !result.startsWith('你赢了')) return;
    const wasBigClear = bigClear;
    if (wasBigClear && wasBigClear.finished) {
      this.scene.start('IntroScene');
      return;
    }
    newMatch();
    updateWindowTitle('GameScene');
    this.refresh();
    this.resultOverlay.setVisible(false);
  }

  update(time, delta){
    if (this.exitConfirm) return;
    for(let i=0;i<9;i++){
      const c = board[i];
      if(c && c.flash>0){
        c.flash = Math.max(0, c.flash - delta/1000);
        const ov = this.overlayRefs[i];
        if(ov) ov.setAlpha(c.flash/0.6*0.8);
      }
    }
    if(turn==='ai'){
      aiTimer -= delta/1000;
      if(aiTimer<=0){
        aiMove();
        if(result && result.startsWith('你赢了')){ if(!bigClear) bigClear = advanceOnWin(); }
        if(turn==='ai'){ turn='player'; aiTimer=0; }
        this.refresh();
      }
    }
    if(currentCfg){
      this.titleText.setText(stripLevelLabel(currentCfg.title || ('第' + G.big + '大关')) + ' - ' + stripLevelLabel(currentCfg.sub || ''));
    }
    if(turn==='player') this.hint.setText(tutorial && !tutorial.done ? '教学中：按黄色提示出牌' : '轮到你了：先点手牌，再点棋盘');
    else if(turn==='ai') this.hint.setText('AI 思考中...');
    else this.hint.setText('');
    this.scoreAi.setText('AI  ' + score('ai'));
    this.scoreP.setText('?  ' + score('player'));

    // tutorial panel
    if (this.tutorialPanel) {
      const showTut = !!(tutorial && !result);
      this.tutorialPanel.setVisible(showTut);
      if (showTut) {
        this.tutorialMsg.setText(tutorial.msg || '');
        this.tutorialMsg2.setText(tutorial.msg2 || '');
        let hint = '';
        if (tutorial.step === 1) hint = '第1步：先出牌。点击下方手牌，再点击中间发光格子。';
        else if (tutorial.step === 2) hint = '第2步：等待 AI 出牌……';
        else if (tutorial.step === 3) hint = '第3步：按黄色提示出牌。接触侧数字更大 = 翻转敌方牌颜色。';
        else if (tutorial.step === 4) hint = '教学完成：继续出牌。';
        this.tutorialHint.setText(hint);
      }
    }

    if(result){
      this.resultOverlay.setVisible(true);
      const win = result.startsWith('你赢了');
      if (win && bigClear) {
        const clearedTitle = bigClear.clearedTitle || ('第' + (bigClear.clearedBig||G.big) + '大关');
        const nextTitle = bigClear.finished ? '全剧情已通关' : ('下一站：第' + (bigClear.nextBig||'') + '大关');
        this.resultText.setText('大关完成！\n' + clearedTitle);
        this.resultSub.setText(nextTitle + '\n' + result + (bigClear.finished ? '' : '\n点击进入下一关'));
        this.showBtn(this.btnRetry, false);
        this.showBtn(this.btnNext, true);
        this.btnNext.y = H/2+70; if(this.btnNext._label) this.btnNext._label.y = H/2+70;
        this.btnBack.y = H/2+130; if(this.btnBack._label) this.btnBack._label.y = H/2+130;
        this.showBtn(this.btnBack, false);
      } else {
        this.resultText.setText(result);
        this.resultSub.setText(win ? '胜利！进入下一关或重玩' : (result.startsWith('你输') ? '战败！重新挑战或退出' : '平局！重新挑战或退出'));
        if (this.btnNext._label) this.btnNext._label.setText('进入下一关');
        this.showBtn(this.btnRetry, !win);
        this.showBtn(this.btnNext, win);
        if(win){
          this.btnNext.y = H/2+40; if(this.btnNext._label) this.btnNext._label.y = H/2+40;
          this.btnBack.y = H/2+100; if(this.btnBack._label) this.btnBack._label.y = H/2+100;
          this.showBtn(this.btnBack, false);
        } else {
          this.btnRetry.y = H/2+40; if(this.btnRetry._label) this.btnRetry._label.y = H/2+40;
          this.btnBack.y = H/2+100; if(this.btnBack._label) this.btnBack._label.y = H/2+100;
          this.showBtn(this.btnBack, true);
        }
      }
    } else {
      this.resultOverlay.setVisible(false);
      this.showBtn(this.btnRetry, false);
      this.showBtn(this.btnNext, false);
      this.showBtn(this.btnBack, false);
    }
  }

  onPointerDown(mx,my){
    if(this.exitConfirm || (this.settings && this.settings.open)) return;
    if(turn!=='player') return;
    const n = handP.length;
    if(n>0){
      const step = HAND_W+6;
      const x0 = W/2 - (n*step-6)/2;
      const hy = H - HAND_H - 35;
      if(my>=hy && my<=hy+HAND_H){
        for(let i=0;i<n;i++){
          const x = x0 + i*step;
          if(mx>=x && mx<=x+HAND_W){ selected = (selected===i)? null : i; this.refresh(); return; }
        }
      }
    }
    if(selected!==null){
      const ci = cellAt(mx,my);
      if(ci!==null && !board[ci]){
        const ok = placeCard('player', selected, ci);
        if(result && result.startsWith('你赢了')){ advanceOnWin(); }
        if(ok){ turn='ai'; aiTimer=0.8; }
        this.refresh();
      }
    }
  }

  refresh(){
    this.selCellHl.forEach(c=>c.destroy()); this.selCellHl=[];
    for(let i=0;i<9;i++){
      if(this.boardCards[i]){ this.boardCards[i].destroy(); this.boardCards[i]=null; }
      this.overlayRefs[i]=null;
    }
    for(let i=0;i<9;i++){
      const c = board[i];
      if(c){
        const r = cellRect(i);
        const cont = makeCard(this, c.card, c.owner, r.x, r.y, CELL_W, CELL_H);
        const ov = this.add.rectangle(r.x,r.y,CELL_W,CELL_H,0xffffff).setOrigin(0,0).setAlpha(c.flash/0.6*0.8);
        cont.add(ov);
        this.overlayRefs[i]=ov;
        this.boardCards[i]=cont;
      }
    }
    const sug = (tutorial && !tutorial.done) ? tutorialSuggestedMove() : null;
    const hintCell = sug ? sug.cell : (tutorial ? tutorial.hintCell : null);
    if(selected!==null){
      for(let i=0;i<9;i++){
        if(!board[i]){
          const r = cellRect(i);
          const hl = this.add.rectangle(r.x+2, r.y+2, r.w-4, r.h-4, 0xffff33, 0.12).setStrokeStyle(2, 0xffff33, 0.6).setOrigin(0,0);
          this.selCellHl.push(hl);
        }
      }
    } else if (tutorial && !tutorial.done && turn === 'player' && (tutorial.step === 1 || tutorial.step === 3) && hintCell !== null && hintCell !== undefined && !board[hintCell]) {
      const r = cellRect(hintCell);
      const hl = this.add.rectangle(r.x+2, r.y+2, r.w-4, r.h-4, 0xfff04d, 0.18).setStrokeStyle(3, 0xfff04d, 0.95).setOrigin(0,0);
      this.selCellHl.push(hl);
    }
    this.playerHandC.forEach(c=>c.destroy());
    this.playerHandC=[];
    const pn = handP.length;
    if(pn>0){
      const step = HAND_W+6;
      const x0 = W/2 - (pn*step-6)/2;
      const hy = H - HAND_H - 35;
      for(let i=0;i<pn;i++){
      const x = x0 + i*step;
      const cont = makeCard(this, handP[i], 'player', x, hy, HAND_W, HAND_H);
      const sug2 = (tutorial && !tutorial.done) ? tutorialSuggestedMove() : null;
      const hintHand = sug2 ? sug2.hand : (tutorial ? tutorial.hintHand : null);
      if (tutorial && !tutorial.done && turn === 'player' && (tutorial.step === 1 || tutorial.step === 3) && hintHand === i && selected !== i) {
        const hl = this.add.rectangle(-5, -5, HAND_W+10, HAND_H+10).setStrokeStyle(4, 0xfff04d, 0.95).setOrigin(0,0);
        const tag = this.add.text(HAND_W/2, -18, '推荐', {fontSize:'13px',color:'#ffe066',fontFamily:FONT}).setOrigin(0.5,1);
        cont.add([hl, tag]);
      }
      if(selected===i){
        const hl = this.add.rectangle(-4, -4, HAND_W+8, HAND_H+8, 0xffff33, 0.25).setStrokeStyle(3, 0xffff33).setOrigin(0,0);
        cont.add(hl);
      }
      this.playerHandC.push(cont);
    }
    }
    this.aiHandC.forEach(c=>c.destroy());
    this.aiHandC=[];
    const an = handA.length;
    if(an>0){
      const step = HAND_W+6;
      const x0 = W/2 - (an*step-6)/2;
      const ay = 30;
      for(let i=0;i<an;i++){
        const x = x0 + i*step;
        const cont = makeCard(this, handA[i], 'ai', x, ay, HAND_W, HAND_H);
        this.aiHandC.push(cont);
      }
    }
  }
}

function makeCard(scene, card, owner, x, y, w, h){
  if(!card) card = {name:'?',top:0,left:0,right:0,bottom:0,level:0};
  const cont = scene.add.container(x,y);
  const ownerColor = owner==='ai' ? 0x5a1616 : 0x1a2b62;
  const body = scene.add.rectangle(0,0,w,h,0x060608).setOrigin(0,0);
  const inner = scene.add.rectangle(3,3,w-6,h-6,ownerColor).setOrigin(0,0);
  const panelX = 8, panelY = Math.floor(h*0.24), panelW = w-16, panelH = Math.floor(h*0.55);
  const panel = scene.add.rectangle(panelX, panelY, panelW, panelH, 0x101014).setOrigin(0,0);
  cont.add([body,inner,panel]);

  const file = CHAR_FILE[card.name];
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

  const name = scene.add.text(8,5, card.name, {fontSize:'14px',color:'#fff',fontFamily:FONT}).setOrigin(0,0);
  const numStyle = {fontSize:'20px',color:'#fff399',fontFamily:FONT,stroke:'#000000',strokeThickness:3};
  // Numbers on card edges (Lua reference: top at y, left at x, right at x+w-width, bottom at y+h-fontH)
  const topT = scene.add.text(Math.floor(w/2), 0, numText(card.top), numStyle).setOrigin(0.5,0);
  const leftT = scene.add.text(0, Math.floor(h/2), numText(card.left), numStyle).setOrigin(0,0.5);
  const rightT = scene.add.text(w, Math.floor(h/2), numText(card.right), numStyle).setOrigin(1,0.5);
  const bottomT = scene.add.text(Math.floor(w/2), h, numText(card.bottom), numStyle).setOrigin(0.5,1);
  const lvl = scene.add.text(6, h-22, 'Lv'+card.level, {fontSize:'12px',color:'#b0bcb0',fontFamily:FONT}).setOrigin(0,0);
  cont.add([name,topT,leftT,rightT,bottomT,lvl]);
  return cont;
}

const config = {
  type: Phaser.AUTO,
  width: W, height: H,
  parent: 'game',
  transparent: true,
  scale: { mode: isMobile() ? Phaser.Scale.HEIGHT_CONTROLS_WIDTH : Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [IntroScene, StoryScene, SelectionScene, GameScene]
};
new Phaser.Game(config);
