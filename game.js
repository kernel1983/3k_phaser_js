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
const CHAR_FILE = {
  '刘备':'liubei','关羽':'guanyu','张飞':'zhangfei','赵云':'zhaoyun','诸葛亮':'zhugeliang',
  '曹操':'caocao','曹仁':'caoren','袁术':'yuanshu','袁绍':'yuanshao','黄忠':'huangzhong',
  '魏延':'weiyan','庞统':'pangtong','廖化':'liaohua','周仓':'zhoucang','孙坚':'sunjian',
  '文丑':'wenchou','颜良':'yanliang','蔡瑁':'caimao','司马徽':'simawei','司马微':'simawei','于禁':'yujing',
  '张辽':'zhangliao','徐晃':'xuhuang','雷薄':'leibo','周瑜':'zhouyu','姜维':'jiangwei',
  '孙权':'sunquan','法正':'fazheng','糜芳':'mifang','路招':'luzhao','兵士':'bingshi',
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
  '张郃':'zhanghe','张允':'zhangyun','赵范':'zhaofan','周泰':'zhoutai','诸葛瞻':'zhugezhan'
};

const DIRS = [
  { dx:0, dy:-1, side:'top' },
  { dx:-1, dy:0, side:'left' },
  { dx:1, dy:0, side:'right' },
  { dx:0, dy:1, side:'bottom' }
];
const OPP = { top:'bottom', left:'right', right:'left', bottom:'top' };

let G = null;
let board = [];
let handP = [], handA = [];
let turn = 'player';
let selected = null;
let aiTimer = 0;
let result = null;
let bigClear = null;
let currentCfg = null;

function defaultG(){ return { big:1, small:1, pLevels:{ '刘备':3, '关羽':3, '张飞':3 } }; }

function migrateG(raw){
  if(!raw) return defaultG();
  if(typeof raw.big !== 'number') raw.big = 1;
  if(typeof raw.big !== 'number') raw.big = 1;
  if(typeof raw.small !== 'number') raw.small = 1;
  if(!raw.pLevels) raw.pLevels = { '刘备':1, '关羽':1, '张飞':1 };
  return raw;
}

function enemyLevel(){ return 1; }
const GENERAL_LEVEL = {
  '朱灵':3,'露昭':3,'纪灵':3,'张勋':2,'陈纪':2,'雷薄':2,'陈兰':2,'韩暹':2,
  '典韦':8,'许褚':7,'夏侯惇':7,'夏侯渊':6,'李典':5,'乐进':5,'于禁':6,'曹洪':5,'曹仁':6,
  '吕布':9,'陈宫':4,'张辽':7,'高顺':6,'赤兔马':9,'袁术':2
};
function cardLevel(name){
  if(name==='刘备'||name==='关羽'||name==='张飞') return G.pLevels[name];
  return GENERAL_LEVEL[name] || 1;
}

function loadLevelPack(big, cb){
  if(window.LEVEL_PACKS && window.LEVEL_PACKS[big]){ cb(); return; }
  const sc = document.createElement('script');
  sc.src = 'level' + big + '.js';
  sc.onload = cb;
  sc.onerror = cb;
  document.head.appendChild(sc);
}
function currentPack(){ return (window.LEVEL_PACKS||{})[G.big]; }
function levelConfig(small){
  const pack = currentPack();
  if(!pack) return null;
  const idx = small - 1;
  if(idx < 0 || idx >= pack.smalls.length) return null;
  const sl = pack.smalls[idx];
  return { title: pack.title, sub: sl.sub, enemies: sl.enemies.slice(), player: sl.player ? sl.player.slice() : null, enemyStats: sl.enemyStats || null };
}

function cardAt(name, lvl){
  lvl = Math.min(10, Math.max(1, lvl));
  if (window.CARD_DATA && CARD_DATA[name] && CARD_DATA[name][lvl-1]) {
    return JSON.parse(JSON.stringify(CARD_DATA[name][lvl-1]));
  }
  // fallback for characters without explicit card data
  const base = 1 + ((lvl-1) % 5);
  return { name:name, level:lvl, top:base+2, left:base+1, right:base+1, bottom:base+2, element:'None' };
}

function saveGame(){ try { localStorage.setItem('tt3k_save', JSON.stringify(G)); } catch(e){} }
function loadGame(){ try { return migrateG(JSON.parse(localStorage.getItem('tt3k_save'))); } catch(e){ return null; } }
function clearSave(){ try { localStorage.removeItem('tt3k_save'); } catch(e){} }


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
  let playerNames = (currentCfg.player && currentCfg.player.length) ? currentCfg.player : ['刘备','关羽','张飞','朱灵','露昭'];
  handP = playerNames.map(name => cardAt(name, cardLevel(name)));
  handA = currentCfg.enemies.map(n => {
    const c = cardAt(n, cardLevel(n));
    const ov = currentCfg.enemyStats && currentCfg.enemyStats[n];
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
function sideValue(card, side, cellIdx){ return card[side]; }
function placeCard(owner, handIdx, cellIdx){
  const hand = owner==='player' ? handP : handA;
  const card = hand[handIdx];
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
        const mine = sideValue(card, d.side, cellIdx);
        const theirs = sideValue(occ.card, OPP[d.side], ni);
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
  create(){
    this.sound.stopByKey('introBgm');
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
    const panel = this.add.rectangle(W/2, H/2, Math.min(900,W-40), 400, 0x000000, 0.6).setOrigin(0.5,0.5).setStrokeStyle(2, 0x9cf);
    const title = this.add.text(W/2, H/2-150, '剧情介绍', {fontSize:'28px',color:'#9cf',fontFamily:FONT}).setOrigin(0.5,0);
    const pack = currentPack() || {};
    const text = pack.story || '';
    const t = this.add.text(W/2, H/2-20, text, {fontSize:'22px',color:'#fff',fontFamily:FONT, align:'center', wordWrap:{width:Math.min(820,W-80)}, lineSpacing:8}).setOrigin(0.5,0);
    const btn = this.add.rectangle(W/2, H/2+120, 160, 46, 0x1a2b62).setOrigin(0.5,0.5).setInteractive({useHandCursor:true});
    const bt = this.add.text(W/2, H/2+120, '继续', {fontSize:'20px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    btn.on('pointerover',()=>btn.setFillStyle(0x2a449d));
    btn.on('pointerout',()=>btn.setFillStyle(0x1a2b62));
    btn.on('pointerdown',()=>{
      if(!G){ G=defaultG(); saveGame(); }
      this.scene.start('GameScene');
    });
  }
}


class SelectionScene extends Phaser.Scene {
  constructor(){ super('SelectionScene'); }
  create(){
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
    const panel = this.add.rectangle(W/2, H/2, Math.min(920,W-40), 520, 0x000000, 0.65).setOrigin(0.5,0.5).setStrokeStyle(2,0x9cf);
    this.add.text(W/2, H/2-220, '选择两位曹方将领', {fontSize:'28px',color:'#9cf',fontFamily:FONT}).setOrigin(0.5,0);
    const cao = ['典韦','许褚','夏侯惇','夏侯渊','李典','乐进','于禁','曹洪','曹仁'];
    this.selected = [];
    this.btns = [];
    const step = MOBILE ? 64 : 70;
    let x0 = W/2 - (cao.length-1)*step/2;
    for(let i=0;i<cao.length;i++){
      const x = x0 + i*step;
      const y = H/2 - 60;
      const btn = this.add.rectangle(x, y, 60, 80, 0x1a2b62).setOrigin(0.5,0.5).setInteractive({useHandCursor:true});
      const txt = this.add.text(x, y, cao[i], {fontSize:'14px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
      btn._name = cao[i]; btn._txt = txt;
      btn.on('pointerdown', ()=>this.toggle(btn));
      this.btns.push(btn);
    }
    const confirm = this.add.rectangle(W/2, H/2+180, 180, 46, 0x1a2b62).setOrigin(0.5,0.5).setInteractive({useHandCursor:true});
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
    if(idx >= 0){ this.selected.splice(idx,1); btn.setFillStyle(0x1a2b62); }
    else {
      if(this.selected.length >= 2) return;
      this.selected.push(btn._name); btn.setFillStyle(0x2a449d);
    }
    this.statusText.setText('已选 ' + this.selected.length + ' / 2');
  }
}

class IntroScene extends Phaser.Scene {
  constructor(){ super('IntroScene'); }
  preload(){
    this.load.audio('introBgm','bgm/intro.ogg');
    for (const [name, file] of Object.entries(CHAR_FILE)) {
      const key = 'char_' + file;
      if (!this.textures.exists(key)) this.load.image(key, 'char/' + file + '.png');
    }
    this.load.on('loaderror', (fileObj)=>{ /* ignore missing audio/image */ });
  }
  create(){
    if (this.cache.audio.exists('introBgm')) {
      this.bgm = this.sound.add('introBgm', { loop: true, volume: 0.5, mute: true });
      this.isMuted = true;
      try { this.bgm.play(); } catch(e){}
      this.input.once('pointerdown', ()=>{ if(this.bgm && !this.bgm.isPlaying) this.bgm.play(); });
    }
    //this.cameras.main.setBackgroundColor('#0b140d');
    //const bg = this.add.image(W/2, H/2, 'introBg');
    //bg.setDisplaySize(W, H);
    //const g = this.add.graphics(); g.fillStyle(0x000000,0.35); g.fillRect(0,0,W,H);
    this.add.text(W/2, 120, '九州三国', {fontSize:'44px',color:'#9cf',fontFamily:FONT}).setOrigin(0.5,0);
    const muteBtn = this.add.rectangle(W-60, 40, 90, 30, 0x1a2b62).setOrigin(0.5,0.5).setInteractive({useHandCursor:true});
    const muteTxt = this.add.text(W-60, 40, '取消静音', {fontSize:'14px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    muteBtn.on('pointerdown', ()=>{ this.isMuted = !this.isMuted; if(this.bgm) this.bgm.setMute(this.isMuted); muteTxt.setText(this.isMuted ? '取消静音' : '静音'); });

    let y = 320;
    const save = loadGame();
    if(save){
      this.makeBtn(W/2, y, '继续游戏', ()=>{ if(this.bgm) this.bgm.stop(); loadLevelPack(save.big||1, ()=>{ G = save; this.scene.start('GameScene'); }); });
      y += 70;
    }
    this.makeBtn(W/2, y, '从新开始', ()=>{
      clearSave();
      G = defaultG();
      saveGame();
      loadLevelPack(G.big, ()=>{ if(this.bgm) this.bgm.stop(); this.scene.start('StoryScene'); });
    });
    this.makeBtn(W/2, y+70, '第二大关 (debug)', ()=>{
      clearSave();
      G = defaultG();
      G.big = 2;
      G.small = 1;
      G.pLevels = { '刘备':4, '关羽':4, '张飞':4 };
      saveGame();
      loadLevelPack(2, ()=>{ if(this.bgm) this.bgm.stop(); this.scene.start('StoryScene'); });
    });
  }
  makeBtn(x,y,label,cb){
    const btn = this.add.rectangle(x,y,220,50,0x1a2b62).setOrigin(0.5,0.5).setInteractive({useHandCursor:true});
    const t = this.add.text(x,y,label,{fontSize:'20px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    btn.on('pointerover',()=>btn.setFillStyle(0x2a449d));
    btn.on('pointerout',()=>btn.setFillStyle(0x1a2b62));
    btn.on('pointerdown',cb);
    return btn;
  }
}

// ---- Game Scene ----
class GameScene extends Phaser.Scene {
  constructor(){ super('GameScene'); }
  create(){
    this.sound.stopByKey('introBgm');
    if(!G) { G = defaultG(); saveGame(); }
    this.cameras.main.setBackgroundColor('#0b140d');
    const bg = this.add.graphics(); bg.fillStyle(0x09140c,1); bg.fillRect(0,0,W,H);
    this.titleText = this.add.text(20,8,'',{fontSize:'16px',color:'#9cf',fontFamily:FONT});
    this.scoreAi = this.add.text(MOBILE ? 20 : 40, MOBILE ? 150 : 160,'',{fontSize:'18px',color:'#f44',fontFamily:FONT});
    this.scoreP = this.add.text(MOBILE ? W-120 : 880, MOBILE ? H-160 : 610,'',{fontSize:'18px',color:'#459',fontFamily:FONT});
    this.hint = this.add.text(20,34,'',{fontSize:'16px',color:'#fff',fontFamily:FONT});
    this.footer = this.add.text(20,H-22,'基本规则：数字大者翻面 | R = 重新开始 | ESC = 退出确认',{fontSize:'14px',color:'#b0bcb0',fontFamily:FONT});
    if(MOBILE) this.footer.setVisible(false);
    const dbg = this.add.rectangle(W-90, 40, 150, 36, 0x663399).setOrigin(0.5,0.5).setInteractive({useHandCursor:true});
    const dbt = this.add.text(W-90, 40, '下一关(debug)', {fontSize:'14px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    const muteBtn = this.add.rectangle(W-60, 80, 90, 30, 0x1a2b62).setOrigin(0.5,0.5).setInteractive({useHandCursor:true});
    const muteTxt = this.add.text(W-60, 80, this.sound.mute ? '取消静音' : '静音', {fontSize:'14px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5);
    muteBtn.on('pointerdown', ()=>{ this.sound.mute = !this.sound.mute; muteTxt.setText(this.sound.mute ? '取消静音' : '静音'); });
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
    this.input.keyboard.on('keydown-R', ()=>{ if(this.exitConfirm) return; newMatch(); this.refresh(); this.resultOverlay.setVisible(false); });
    this.input.keyboard.on('keydown-ESC', ()=>{
      if (this.exitConfirm) this.hideExitConfirm();
      else this.showExitConfirm();
    });
    this.input.keyboard.on('keydown-N', ()=>{ if(this.exitConfirm) return; const pack=currentPack(); const max=(pack&&pack.smalls.length)||1; if(G.small<max) G.small++; else if(window.LEVEL_PACKS&&window.LEVEL_PACKS[G.big+1]){ G.big++; G.small=1;} saveGame(); newMatch(); this.refresh(); this.resultOverlay.setVisible(false); });

    newMatch();
    this.refresh();
  }

  makeBtn(x,y,label,cb){
    const btn = this.add.rectangle(x,y,220,50,0x1a2b62).setOrigin(0.5,0.5).setInteractive({useHandCursor:true}).setVisible(false);
    const t = this.add.text(x,y,label,{fontSize:'18px',color:'#fff',fontFamily:FONT}).setOrigin(0.5,0.5).setVisible(false);
    btn.on('pointerover',()=>btn.setFillStyle(0x2a449d));
    btn.on('pointerout',()=>btn.setFillStyle(0x1a2b62));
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
        if(result && result.startsWith('你赢了')){ advanceOnWin(); }
        if(turn==='ai'){ turn='player'; aiTimer=0; }
        this.refresh();
      }
    }
    if(currentCfg){
      this.titleText.setText(G.big + '-' + G.small + '  |  ' + (currentCfg.sub || ''));
    }
    if(turn==='player') this.hint.setText('轮到你了：先点手牌，再点棋盘');
    else if(turn==='ai') this.hint.setText('AI 思考中...');
    else this.hint.setText('');
    this.scoreAi.setText('AI  ' + score('ai'));
    this.scoreP.setText('你  ' + score('player'));

    if(result){
      this.resultOverlay.setVisible(true);
      const win = result.startsWith('你赢了');
      if (win && bigClear) {
        const clearedTitle = bigClear.clearedTitle || ('第' + (bigClear.clearedBig||G.big) + '大关');
        const nextTitle = bigClear.finished ? '全剧情已通关' : ('下一站：第' + (bigClear.nextBig||'') + '大关');
        this.resultText.setText('大关完成！\n' + clearedTitle);
        this.resultSub.setText(nextTitle + '\n本场战果：' + result + (bigClear.finished ? '' : '\n主将等级已提升，准备迎接下一大关'));
        if (this.btnNext._label) this.btnNext._label.setText(bigClear.finished ? '返回主菜单' : '进入下一大关');
        this.showBtn(this.btnRetry, false);
        this.showBtn(this.btnNext, true);
        this.btnNext.y = H/2+70; if(this.btnNext._label) this.btnNext._label.y = H/2+70;
        this.btnBack.y = H/2+130; if(this.btnBack._label) this.btnBack._label.y = H/2+130;
        this.showBtn(this.btnBack, false);
      } else {
        this.resultText.setText(result);
        this.resultSub.setText(win ? '胜利！进入下一关或重玩' : (result.startsWith('你输了') ? '战败！重新挑战或退出' : '平局！重新挑战或退出'));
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
    if(this.exitConfirm) return;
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
    if(selected!==null){
      for(let i=0;i<9;i++){
        if(!board[i]){
          const r = cellRect(i);
          const hl = this.add.rectangle(r.x+2, r.y+2, r.w-4, r.h-4, 0xffff33, 0.12).setStrokeStyle(2, 0xffff33, 0.6).setOrigin(0,0);
          this.selCellHl.push(hl);
        }
      }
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
  if (file) {
    const key = 'char_' + file;
    if (scene.textures.exists(key)) {
      const src = scene.textures.get(key).getSourceImage();
      const sc = Math.max(panelW / src.width, panelH / src.height);
      const cropW = panelW / sc;
      const cropH = panelH / sc;
      const cropX = (src.width - cropW) / 2;
      const cropY = (src.height - cropH) / 2;
      const portrait = scene.add.image(panelX + panelW/2, panelY + panelH/2, key);
      portrait.setCrop(cropX, cropY, cropW, cropH);
      portrait.setDisplaySize(panelW, panelH);
      portrait.setAlpha(0.95);
      cont.add(portrait);
    }
  }

  const name = scene.add.text(8,5, card.name, {fontSize:'14px',color:'#fff',fontFamily:FONT}).setOrigin(0,0);
  const nw = 22;
  const topT = scene.add.text(Math.floor((w-nw)/2), Math.floor(h*0.26), numText(card.top), {fontSize:'20px',color:'#fff399',fontFamily:FONT}).setOrigin(0,0);
  const leftT = scene.add.text(10, Math.floor(h*0.46), numText(card.left), {fontSize:'20px',color:'#fff399',fontFamily:FONT}).setOrigin(0,0);
  const rightT = scene.add.text(w-26, Math.floor(h*0.46), numText(card.right), {fontSize:'20px',color:'#fff399',fontFamily:FONT}).setOrigin(0,0);
  const bottomT = scene.add.text(Math.floor((w-nw)/2), h-30, numText(card.bottom), {fontSize:'20px',color:'#fff399',fontFamily:FONT}).setOrigin(0,0);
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
