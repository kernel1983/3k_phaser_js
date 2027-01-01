/*
 * 三国九州 · 五人小队（simple.html / simple.js）
 * 独立自包含 Phaser 3 简化版（竖屏 540×1080，Scale.FIT 自适应手机竖屏）：
 *  - 无关卡推进、无等级概念：所有卡牌四围固定，不存在 level / Lv / 升级成长，只有“换牌变强”。
 *  - 从 5 名普通士兵起步，随机匹配“总攻击值（四围之和 × 5 张）相近”的敌方 5 人小队。
 *  - 3×3 对战：各 5 张手牌、玩家先手、相邻接触侧数字严格大于则翻牌，满 9 格按“场上牌数 + 剩余手牌数”计分。
 *  - 胜利后从对方 5 人中挑 1 人加入队伍，同时丢弃己方 1 人（保持 5 人），再随机匹配下一批实力相近对手。
 *  - 平局不丢牌、连胜保留，可重打或换一批对手；战败只清当前连胜、队伍完整保留，可换其它队伍再战（主动“重新组队”才回到 5 士兵）。
 */
(function () {
  'use strict';

  if (typeof Phaser === 'undefined') {
    const el = document.getElementById('bootLoading');
    if (el) el.innerHTML = 'Phaser 引擎加载失败，请检查网络后刷新页面';
    return;
  }

  const W = 540;
  const H = 1080;
  const FONT = '"Microsoft YaHei","SimHei","PingFang SC","Noto Sans CJK SC",sans-serif';

  const SAVE_KEY = 'tt3k_simple_run_v1';
  const META_KEY = 'tt3k_simple_meta_v1';
  const MUTE_KEY = 'tt3k_simple_muted_v1';

  const BG_COLOR = 0x0b140d;
  const BTN_FILL = 0x0d130e;
  const BTN_LINE = 0x7a807a;
  const BTN_LINE_HI = 0xe8c766;
  const GOLD_TEXT = '#f0d47a';

  const OWNER_STYLE = {
    player: { fill: 0x1a2b62, border: 0x5e8eff, glow: 0x5e8eff, text: '#8fb8ff', chip: 0x0b1533 },
    ai: { fill: 0x5a1616, border: 0xf07070, glow: 0xf07070, text: '#f4a0a0', chip: 0x2b0b0b },
    neutral: { fill: 0x26291e, border: 0xb8a86a, glow: 0xe8c766, text: '#e8d48b', chip: 0x14160d }
  };

  // ---- 头像与静态四围数据（数值固定，不含任何等级字段） ----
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

  const CHAR_ATLAS_CELLS = {'bianxi':{x:0,y:0},'bingshi':{x:128,y:0},'bubing':{x:256,y:0},'caimao':{x:384,y:0},'caocao':{x:512,y:0},'caohong':{x:640,y:0},'caoren':{x:768,y:0},'chengpu':{x:896,y:0},'chenji':{x:1024,y:0},'chenlan':{x:1152,y:0},'chensun':{x:1280,y:0},'chenying':{x:1408,y:0},'daofushou':{x:0,y:128},'daozei':{x:128,y:128},'dianwei':{x:256,y:128},'dongchao':{x:384,y:128},'dongcheng':{x:512,y:128},'dongheng':{x:640,y:128},'fazheng':{x:768,y:128},'fengxi':{x:896,y:128},'ganning':{x:1024,y:128},'gongshou':{x:1152,y:128},'gongzhi':{x:1280,y:128},'guanping':{x:1408,y:128},'guanxing':{x:0,y:256},'guanyu':{x:128,y:256},'handang':{x:256,y:256},'hanfu':{x:384,y:256},'hanxian':{x:512,y:256},'hanxuan':{x:640,y:256},'huanggai':{x:768,y:256},'huangzhong':{x:896,y:256},'huwei':{x:1024,y:256},'jiangqin':{x:1152,y:256},'jiangwei':{x:1280,y:256},'jianyong':{x:1408,y:256},'jiling':{x:0,y:384},'jinxuan':{x:128,y:384},'kongxiu':{x:256,y:384},'kuaiyue':{x:384,y:384},'leibo':{x:512,y:384},'lejin':{x:640,y:384},'lengbao':{x:768,y:384},'liaohua':{x:896,y:384},'lidian':{x:1024,y:384},'lingtong':{x:1152,y:384},'liubei':{x:1280,y:384},'liudu':{x:1408,y:384},'liuxun':{x:0,y:512},'liuzhang':{x:128,y:512},'lusu':{x:256,y:512},'luxun':{x:384,y:512},'luzhao':{x:512,y:512},'lvchang':{x:640,y:512},'lvmeng':{x:768,y:512},'machao':{x:896,y:512},'madai':{x:1024,y:512},'maliang':{x:1152,y:512},'manchong':{x:1280,y:512},'masu':{x:1408,y:512},'mengtan':{x:0,y:640},'mifang':{x:128,y:640},'mizhu':{x:256,y:640},'nushou':{x:384,y:640},'pangde':{x:512,y:640},'pangtong':{x:640,y:640},'panzhang':{x:768,y:640},'qibing':{x:896,y:640},'qinqi':{x:1024,y:640},'shanzei':{x:1152,y:640},'shuijun':{x:1280,y:640},'simashi':{x:1408,y:640},'simawei':{x:0,y:768},'simayi':{x:128,y:768},'simazhao':{x:256,y:768},'sunjian':{x:384,y:768},'sunqian':{x:512,y:768},'sunquan':{x:640,y:768},'wangfu':{x:768,y:768},'wangping':{x:896,y:768},'wangzhi':{x:1024,y:768},'weiyan':{x:1152,y:768},'wenchou':{x:1280,y:768},'wuban':{x:1408,y:768},'xiahoudun':{x:0,y:896},'xiahoujie':{x:128,y:896},'xiahouyuan':{x:256,y:896},'xingdaorong':{x:384,y:896},'xuchu':{x:512,y:896},'xuhuang':{x:640,y:896},'xusheng':{x:768,y:896},'xushu':{x:896,y:896},'yanghuai':{x:1024,y:896},'yanliang':{x:1152,y:896},'yanyan':{x:1280,y:896},'yuanshao':{x:1408,y:896},'yuanshu':{x:0,y:1024},'yujing':{x:128,y:1024},'zhangbao':{x:256,y:1024},'zhangfei':{x:384,y:1024},'zhanghe':{x:512,y:1024},'zhangliao':{x:640,y:1024},'zhangnan':{x:768,y:1024},'zhangren':{x:896,y:1024},'zhangwu':{x:1024,y:1024},'zhangxun':{x:1152,y:1024},'zhangyun':{x:1280,y:1024},'zhaofan':{x:1408,y:1024},'zhaoyun':{x:0,y:1152},'zhoucang':{x:128,y:1152},'zhoutai':{x:256,y:1152},'zhouyu':{x:384,y:1152},'zhugeliang':{x:512,y:1152},'zhugezhan':{x:640,y:1152},'zhuling':{x:768,y:1152},'zhuran':{x:896,y:1152}};

  const CARD_QUADS = {
  "刘备": [6,6,7,6],
  "关羽": [8,7,8,6],
  "张飞": [9,5,7,6],
  "赵云": [7,8,7,6],
  "诸葛亮": [6,8,7,8],
  "曹操": [7,7,8,6],
  "曹仁": [7,6,7,4],
  "袁术": [3,4,4,4],
  "袁绍": [4,5,6,7],
  "黄忠": [9,6,7,9],
  "魏延": [7,7,7,6],
  "庞统": [9,7,9,6],
  "廖化": [6,6,6,6],
  "周仓": [6,7,4,7],
  "孙坚": [6,5,5,6],
  "文丑": [7,7,7,7],
  "颜良": [7,8,8,5],
  "蔡瑁": [6,5,6,7],
  "司马徽": [5,5,6,6],
  "司马微": [5,6,5,6],
  "于禁": [6,6,6,6],
  "张辽": [8,6,6,6],
  "徐晃": [6,6,7,7],
  "雷薄": [3,6,4,4],
  "周瑜": [7,7,7,6],
  "姜维": [7,8,8,8],
  "孙权": [4,6,4,7],
  "法正": [7,6,7,8],
  "糜芳": [6,6,6,4],
  "路招": [6,5,5,4],
  "兵士": [3,3,3,4],
  "刀斧手": [4,2,5,3],
  "山贼": [4,4,3,3],
  "步兵": [4,3,4,3],
  "水军": [3,4,4,3],
  "骑兵": [4,4,4,2],
  "陈纪": [4,3,4,5],
  "陈兰": [5,4,4,3],
  "韩暹": [4,3,3,5],
  "纪灵": [5,6,4,3],
  "张勋": [5,4,4,4],
  "李典": [6,7,7,4],
  "夏侯惇": [7,7,8,6],
  "夏侯渊": [6,7,6,5],
  "盗贼": [3,4,3,4],
  "弓手": [5,2,3,3],
  "护卫": [3,4,3,5],
  "典韦": [7,7,6,9],
  "孔秀": [6,6,5,5],
  "刘璋": [4,6,6,6],
  "马超": [8,6,8,5],
  "马岱": [7,7,7,7],
  "司马师": [5,6,7,8],
  "司马懿": [7,8,7,7],
  "司马昭": [6,6,8,7],
  "许褚": [8,7,7,5],
  "严颜": [6,6,7,7],
  "张任": [8,6,5,8],
  "关平": [5,7,7,7],
  "关兴": [9,6,6,9],
  "马良": [6,6,5,6],
  "马谡": [6,6,7,5],
  "曹洪": [6,5,5,8],
  "程普": [6,6,6,6],
  "董衡": [6,5,5,6],
  "巩志": [6,6,4,6],
  "韩当": [5,7,5,8],
  "韩玄": [6,6,5,5],
  "黄盖": [6,7,6,7],
  "蒋钦": [6,6,7,5],
  "金旋": [6,6,5,5],
  "凌统": [7,7,7,7],
  "刘度": [3,5,7,5],
  "刘循": [6,6,6,4],
  "鲁肃": [7,6,5,5],
  "陆逊": [8,7,8,8],
  "吕蒙": [6,5,4,6],
  "庞德": [8,7,7,7],
  "夏侯杰": [6,6,6,4],
  "邢道荣": [7,5,8,4],
  "徐庶": [6,6,8,6],
  "张苞": [8,8,8,7],
  "张郃": [9,7,9,6],
  "张允": [6,6,5,6],
  "赵范": [4,5,5,5],
  "周泰": [7,6,6,7],
  "诸葛瞻": [7,7,6,6],
  "乐进": [5,6,6,6],
  "冯习": [6,4,7,7],
  "卞喜": [6,6,5,5],
  "吕常": [5,6,5,6],
  "吴班": [4,7,6,5],
  "孙乾": [4,5,4,5],
  "孟坦": [7,5,4,4],
  "张南": [6,5,6,5],
  "张武": [4,6,6,6],
  "徐盛": [7,8,7,6],
  "朱灵": [4,4,7,5],
  "朱然": [7,7,6,6],
  "满宠": [5,7,6,7],
  "潘璋": [6,6,7,7],
  "王平": [7,6,5,7],
  "王植": [5,4,4,7],
  "王甫": [6,6,6,6],
  "甘宁": [9,7,8,6],
  "秦琪": [6,6,6,6],
  "简雍": [5,4,5,5],
  "糜竺": [6,6,3,5],
  "董承": [5,6,5,4],
  "董超": [5,5,7,4],
  "蒯越": [4,6,6,5],
  "陈孙": [6,5,5,5],
  "陈应": [6,4,5,6],
  "韩福": [5,5,6,7],
  "冷苞": [5,5,5,5],
  "弩手": [5,3,2,4],
  "杨怀": [5,5,6,4]
};

  const SIDE_KEYS = ['top', 'left', 'right', 'bottom'];
  const DIRS = [
    { dx: 0, dy: -1, side: 'top', opp: 'bottom' },
    { dx: -1, dy: 0, side: 'left', opp: 'right' },
    { dx: 1, dy: 0, side: 'right', opp: 'left' },
    { dx: 0, dy: 1, side: 'bottom', opp: 'top' }
  ];

  const TROOP_NAMES = ['兵士', '步兵', '弓手', '骑兵', '水军', '刀斧手', '山贼', '盗贼', '护卫', '弩手']
    .filter(n => !!CARD_QUADS[n]);
  const TROOP_SET = new Set(TROOP_NAMES);
  const START_TEAM = ['兵士', '步兵', '弓手', '骑兵', '水军'].filter(n => !!CARD_QUADS[n]);
  while (START_TEAM.length < 5) START_TEAM.push(TROOP_NAMES[0] || Object.keys(CARD_QUADS)[0]);

  const ALL_NAMES = Object.keys(CARD_QUADS).filter(n => {
    const f = CHAR_FILE[n];
    return !!(f && CHAR_ATLAS_CELLS[f]);
  });
  const ALL_POWER = {};
  ALL_NAMES.forEach(n => {
    const q = CARD_QUADS[n];
    ALL_POWER[n] = q[0] + q[1] + q[2] + q[3];
  });

  function numText(v) { return v >= 10 ? 'A' : String(v); }

  // 返回全新的卡牌实例：只有固定四围与名字，永远没有 level 字段
  function cardFromName(name) {
    const q = CARD_QUADS[name] || [3, 3, 3, 3];
    return { name: name, top: q[0], left: q[1], right: q[2], bottom: q[3] };
  }

  function cardPower(card) {
    return (card.top || 0) + (card.left || 0) + (card.right || 0) + (card.bottom || 0);
  }

  function teamPower(cards) {
    let s = 0;
    for (const c of cards) s += (typeof c === 'string') ? (ALL_POWER[c] || 0) : cardPower(c);
    return s;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // ---- 随机匹配“总攻击值相近”的 5 人对手 ----
  function weightedPick(pool, weights, excludeSet) {
    let total = 0;
    const valid = [];
    for (let i = 0; i < pool.length; i++) {
      const item = pool[i];
      if (excludeSet.has(item.name)) continue;
      valid.push(i);
      total += weights[i];
    }
    if (!valid.length || total <= 0) return null;
    let r = Math.random() * total;
    for (const i of valid) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[valid[valid.length - 1]];
  }

  function rollOpponentNames(myPower, avoidNames, excludeNames) {
    const T = Math.max(50, Math.round(myPower || teamPower(START_TEAM)));
    const avg = T / 5;
    const sigma = avg < 16 ? 2.0 : 2.9;
    const hardExclude = new Set(excludeNames || []);
    const pool = ALL_NAMES.filter(n => !hardExclude.has(n)).map(n => ({ name: n, power: ALL_POWER[n] }));
    if (pool.length < 5) {
      // 极端兜底（理论上 pool 有 110+ 项不会触发）
      return shuffle(TROOP_NAMES.filter(n => !hardExclude.has(n))).slice(0, 5);
    }
    const weights = pool.map(it => {
      let w = Math.exp(-Math.pow(it.power - avg, 2) / (2 * sigma * sigma)) + 0.22;
      if (avg <= 15.6 && TROOP_SET.has(it.name)) w *= 2.4; // 前期士兵兵种占多数，间或混入低阶将领/头目
      return w;
    });
    const tol = Math.max(3, Math.round(T * 0.05));
    const avoidSet = new Set(avoidNames || []);
    const candidates = [];
    const seenKey = new Set();

    for (let iter = 0; iter < 56; iter++) {
      const used = new Set();
      const team = [];
      for (let k = 0; k < 5; k++) {
        const it = weightedPick(pool, weights, used);
        if (!it) break;
        used.add(it.name);
        team.push(it);
      }
      if (team.length < 5) continue;
      let sum = team.reduce((acc, c) => acc + c.power, 0);

      // 局部替换微调：贴近目标 T 即可（±1 停止），保留阵容多样性
      for (let pass = 0; pass < 10 && Math.abs(sum - T) > 1; pass++) {
        let bestGain = 0, bestSlot = -1, bestCard = null;
        const tries = 18;
        for (let t = 0; t < tries; t++) {
          const slot = Math.floor(Math.random() * 5);
          const cand = weightedPick(pool, weights, used);
          if (!cand) continue;
          const newSum = sum - team[slot].power + cand.power;
          const gain = Math.abs(sum - T) - Math.abs(newSum - T);
          if (gain > bestGain) {
            bestGain = gain;
            bestSlot = slot;
            bestCard = cand;
          }
        }
        if (bestSlot < 0) break;
        used.delete(team[bestSlot].name);
        team[bestSlot] = bestCard;
        used.add(bestCard.name);
        sum = team.reduce((acc, c) => acc + c.power, 0);
      }

      const names = team.map(c => c.name);
      const key = names.slice().sort().join('|');
      if (seenKey.has(key)) continue;
      seenKey.add(key);
      const overlapAvoid = names.reduce((acc, n) => acc + (avoidSet.has(n) ? 1 : 0), 0);
      candidates.push({ names, sum, diff: Math.abs(sum - T), overlapAvoid });
    }

    let list = candidates.filter(c => c.diff <= tol);
    if (!list.length) {
      list = candidates.slice().sort((a, b) => a.diff - b.diff).slice(0, 24);
      if (!list.length) return shuffle(TROOP_NAMES.filter(n => !hardExclude.has(n))).slice(0, 5);
    }
    // 换一批时优先与上一批重名不超过 1 张（其次不超过 2 张），并在容差内均匀随机，避免老阵容反复出现
    const fresh1 = list.filter(c => c.overlapAvoid <= 1);
    const fresh2 = list.filter(c => c.overlapAvoid <= 2);
    const chosenPool = fresh1.length ? fresh1 : (fresh2.length ? fresh2 : list);
    const chosen = chosenPool[Math.floor(Math.random() * chosenPool.length)];
    return chosen.names.slice();
  }

  // ---- 纯规则对战引擎（与 UI 解耦，便于自检） ----
  let _uidSeq = 1;

  class MatchCore {
    constructor(playerNames, enemyNames) {
      this.board = new Array(9).fill(null); // { card, owner:'player'|'ai' }
      this.handP = shuffle(playerNames.map(n => cardFromName(n)));
      this.handA = shuffle(enemyNames.map(n => cardFromName(n)));
      this.handP.forEach(c => { c.uid = _uidSeq++; });
      this.handA.forEach(c => { c.uid = _uidSeq++; });
      this.turn = 'player'; // 'player' | 'ai' | 'over'
      this.outcome = null;  // { winner:'player'|'ai'|'draw', ps, as }
    }

    score(owner) {
      let s = 0;
      for (let i = 0; i < 9; i++) if (this.board[i] && this.board[i].owner === owner) s++;
      const hand = owner === 'player' ? this.handP : this.handA;
      return s + hand.length;
    }

    scores() { return { p: this.score('player'), a: this.score('ai') }; }

    filledCount() {
      let n = 0;
      for (let i = 0; i < 9; i++) if (this.board[i]) n++;
      return n;
    }

    // 返回 { ok, card, cellIdx, flipped:[cellIdx...], over, outcome }
    place(owner, handIdx, cellIdx) {
      if (this.turn !== owner || this.turn === 'over') return { ok: false, reason: 'not_turn' };
      if (cellIdx < 0 || cellIdx > 8 || this.board[cellIdx]) return { ok: false, reason: 'bad_cell' };
      const hand = owner === 'player' ? this.handP : this.handA;
      if (handIdx < 0 || handIdx >= hand.length) return { ok: false, reason: 'bad_hand' };

      const card = hand.splice(handIdx, 1)[0];
      this.board[cellIdx] = { card, owner };
      const col = cellIdx % 3;
      const row = Math.floor(cellIdx / 3);
      const flipped = [];

      for (const d of DIRS) {
        const nc = col + d.dx, nr = row + d.dy;
        if (nc < 0 || nc > 2 || nr < 0 || nr > 2) continue;
        const ni = nr * 3 + nc;
        const occ = this.board[ni];
        if (occ && occ.owner !== owner) {
          if (card[d.side] > occ.card[d.opp]) {
            occ.owner = owner;
            flipped.push(ni);
          }
        }
      }

      if (this.filledCount() === 9) {
        this.turn = 'over';
        const ps = this.score('player'), as = this.score('ai');
        this.outcome = { winner: ps > as ? 'player' : (ps < as ? 'ai' : 'draw'), ps, as };
      } else {
        this.turn = owner === 'player' ? 'ai' : 'player';
      }
      return { ok: true, card, cellIdx, flipped, over: this.turn === 'over', outcome: this.outcome };
    }

    // 参考 game.js / main.lua 的评分（翻转收益 + 守边收益），用固定温度的 softmax + 少量偶发漏算选型。
    // 参数全局固定、与关卡/等级无关：乱点大多数落败，普通贪心玩家约半数胜算，会保护弱边的玩家胜率更高。
    aiChoose() {
      const scored = [];
      for (let hi = 0; hi < this.handA.length; hi++) {
        const card = this.handA[hi];
        for (let ci = 0; ci < 9; ci++) {
          if (this.board[ci]) continue;
          let flips = 0, defended = 0;
          const col = ci % 3, row = Math.floor(ci / 3);
          for (const d of DIRS) {
            const nc = col + d.dx, nr = row + d.dy;
            if (nc < 0 || nc > 2 || nr < 0 || nr > 2) { defended++; continue; }
            const ni = nr * 3 + nc;
            const occ = this.board[ni];
            if (!occ) continue;
            if (occ.owner === 'player') {
              if (card[d.side] > occ.card[d.opp]) flips++;
              else defended++;
            } else {
              defended++;
            }
          }
          scored.push({ hi, ci, base: flips * 100 + defended * 8 });
        }
      }
      if (!scored.length) return null;
      if (Math.random() < 0.12) {
        const r = scored[Math.floor(Math.random() * scored.length)];
        return { hi: r.hi, ci: r.ci };
      }
      let maxS = -Infinity;
      for (const it of scored) {
        it.s = it.base + Math.random() * 4;
        if (it.s > maxS) maxS = it.s;
      }
      let sum = 0;
      for (const it of scored) {
        it.w = Math.exp((it.s - maxS) / 35);
        sum += it.w;
      }
      let r = Math.random() * sum;
      for (const it of scored) {
        r -= it.w;
        if (r <= 0) return { hi: it.hi, ci: it.ci };
      }
      const last = scored[scored.length - 1];
      return { hi: last.hi, ci: last.ci };
    }

    aiStep() {
      if (this.turn !== 'ai' || this.turn === 'over') return { ok: false };
      const mv = this.aiChoose();
      if (!mv) return { ok: false };
      return this.place('ai', mv.hi, mv.ci);
    }
  }

  function createMatch(playerNames, enemyNames) {
    return new MatchCore(playerNames, enemyNames);
  }

  // ---- 独立本地存档（不碰 game.js 的 tt3k_save） ----
  const run = {
    team: START_TEAM.slice(),
    enemy: [],
    streak: 0,
    wins: 0,
    pendingReward: false,
    banner: ''
  };
  const meta = { bestStreak: 0, totalWins: 0 };
  let muted = false;

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, val) {
    try { window.localStorage.setItem(key, val); } catch (e) {}
  }

  function validNameList(arr) {
    return Array.isArray(arr) && arr.length === 5 && new Set(arr).size === 5 &&
      arr.every(n => typeof n === 'string' && !!CARD_QUADS[n] && ALL_NAMES.indexOf(n) >= 0);
  }

  function loadMeta() {
    try {
      const raw = JSON.parse(safeGet(META_KEY) || '{}');
      if (raw && typeof raw === 'object') {
        meta.bestStreak = Math.max(0, parseInt(raw.bestStreak, 10) || 0);
        meta.totalWins = Math.max(0, parseInt(raw.totalWins, 10) || 0);
      }
    } catch (e) {}
    muted = safeGet(MUTE_KEY) === '1';
  }

  function saveMeta() {
    safeSet(META_KEY, JSON.stringify({ bestStreak: meta.bestStreak, totalWins: meta.totalWins }));
  }

  function saveRun() {
    safeSet(SAVE_KEY, JSON.stringify({
      team: run.team.slice(),
      enemy: run.enemy.slice(),
      streak: run.streak,
      wins: run.wins,
      pendingReward: !!run.pendingReward
    }));
  }

  function loadRun() {
    loadMeta();
    let loaded = false;
    run.pendingReward = false;
    try {
      const raw = JSON.parse(safeGet(SAVE_KEY) || 'null');
      if (raw && validNameList(raw.team)) {
        run.team = raw.team.slice(0, 5);
        run.streak = Math.max(0, parseInt(raw.streak, 10) || 0);
        run.wins = Math.max(0, parseInt(raw.wins, 10) || 0);
        run.enemy = validNameList(raw.enemy)
          ? raw.enemy.slice(0, 5)
          : rollOpponentNames(teamPower(run.team), raw.enemy);
        run.pendingReward = !!raw.pendingReward && validNameList(raw.enemy);
        loaded = true;
      }
    } catch (e) {}
    if (!loaded) resetRun(false);
    if (!validNameList(run.enemy)) {
      run.enemy = rollOpponentNames(teamPower(run.team), run.enemy);
      saveRun();
    }
  }

  function resetRun(rollNew = true) {
    run.team = START_TEAM.slice(0, 5);
    run.streak = 0;
    run.wins = 0;
    run.pendingReward = false;
    run.banner = '';
    run.enemy = rollOpponentNames(teamPower(run.team));
    saveRun();
    return rollNew;
  }

  function rerollEnemy() {
    run.enemy = rollOpponentNames(teamPower(run.team), run.enemy);
    saveRun();
  }

  function recordWin() {
    run.wins += 1;
    run.streak += 1;
    run.pendingReward = true;
    meta.totalWins += 1;
    if (run.streak > meta.bestStreak) meta.bestStreak = run.streak;
    saveMeta();
    saveRun();
  }

  function recordLoss() {
    // 战败保留队伍与累计胜场，只把当前连胜清零
    run.streak = 0;
    run.pendingReward = false;
    saveRun();
  }

  function toggleMute() {
    muted = !muted;
    safeSet(MUTE_KEY, muted ? '1' : '0');
    return muted;
  }

  // ---- 轻量合成音效（零外部音频下载，首次触摸后自动解锁 WebAudio） ----
  let _audioCtx = null;
  function unlockAudio() {
    if (muted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!_audioCtx) _audioCtx = new AC();
      if (_audioCtx.state === 'suspended') _audioCtx.resume();
    } catch (e) {}
  }

  function beep(freq, dur, type, delay, vol) {
    if (muted || !_audioCtx) return;
    try {
      const t0 = _audioCtx.currentTime + (delay || 0);
      const osc = _audioCtx.createOscillator();
      const g = _audioCtx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.06, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(_audioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch (e) {}
  }

  const SFX = {
    unlock: unlockAudio,
    click() { unlockAudio(); beep(520, 0.06, 'triangle', 0, 0.05); },
    select() { unlockAudio(); beep(660, 0.07, 'sine', 0, 0.05); },
    place() { beep(320, 0.08, 'triangle', 0, 0.07); beep(480, 0.07, 'triangle', 0.05, 0.05); },
    flip() { beep(740, 0.08, 'square', 0, 0.03); beep(980, 0.09, 'triangle', 0.06, 0.05); },
    win() { [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.16, 'triangle', i * 0.09, 0.06)); },
    lose() { [392, 330, 262].forEach((f, i) => beep(f, 0.2, 'sawtooth', i * 0.12, 0.035)); }
  };

  // ---- UI 工具 ----
  function drawSceneBg(scene, accentColor) {
    scene.cameras.main.setBackgroundColor(BG_COLOR);
    const g = scene.add.graphics();
    g.fillStyle(BG_COLOR, 1);
    g.fillRect(0, 0, W, H);
    // 顶部与底部淡淡光晕带
    g.fillStyle(accentColor || 0x1c3322, 0.28);
    g.fillRect(0, 0, W, 130);
    g.lineStyle(1, 0x3a4d38, 0.55);
    g.strokeRect(8, 8, W - 16, H - 16);
    return g;
  }

  function styleFrame(rect, selected, hiColor) {
    rect.setFillStyle(BTN_FILL, 0.96);
    rect.setStrokeStyle(selected ? 2.5 : 1.5, selected ? (hiColor || BTN_LINE_HI) : BTN_LINE, 1);
  }

  function makeButton(scene, x, y, w, h, label, opts) {
    opts = opts || {};
    const cont = scene.add.container(x, y);
    const bg = scene.add.rectangle(0, 0, w, h, opts.fill !== undefined ? opts.fill : BTN_FILL, 0.97);
    bg.setStrokeStyle(2, opts.line !== undefined ? opts.line : BTN_LINE, 1);
    bg.setInteractive({ useHandCursor: true });
    const txt = scene.add.text(0, 0, label, {
      fontSize: (opts.fontSize || 22) + 'px',
      color: opts.color || '#ece6cf',
      fontFamily: FONT,
      fontStyle: opts.bold === false ? 'normal' : 'bold'
    }).setOrigin(0.5);
    cont.add([bg, txt]);
    cont.bgRect = bg;
    cont.labelText = txt;
    cont._enabled = true;
    cont._opts = opts;

    const refreshVisual = (hover) => {
      if (!cont._enabled) {
        bg.setFillStyle(BTN_FILL, 0.7);
        bg.setStrokeStyle(1.5, 0x4a504a, 0.8);
        txt.setAlpha(0.45);
        return;
      }
      txt.setAlpha(1);
      const hi = hover || opts.primary;
      bg.setFillStyle(hover ? 0x1d2b1c : (opts.fill !== undefined ? opts.fill : (opts.primary ? 0x1b2a18 : BTN_FILL)), 0.97);
      bg.setStrokeStyle(hover || opts.primary ? 2.5 : 2, hi ? (opts.hiColor || BTN_LINE_HI) : (opts.line !== undefined ? opts.line : BTN_LINE), 1);
    };
    cont.refreshVisual = refreshVisual;

    bg.on('pointerover', () => { if (cont._enabled) refreshVisual(true); });
    bg.on('pointerout', () => refreshVisual(false));
    bg.on('pointerdown', () => {
      SFX.unlock();
      if (!cont._enabled) return;
      cont.setScale(0.97);
    });
    bg.on('pointerup', () => {
      cont.setScale(1);
      if (!cont._enabled) return;
      refreshVisual(true);
      SFX.click();
      if (typeof opts.onClick === 'function') opts.onClick(cont);
    });

    cont.setLabel = function (s) { txt.setText(s); return cont; };
    cont.setEnabled = function (flag) {
      cont._enabled = !!flag;
      if (cont._enabled) bg.setInteractive({ useHandCursor: true });
      else bg.disableInteractive();
      refreshVisual(false);
      return cont;
    };
    refreshVisual(false);
    return cont;
  }

  // 通用模态弹窗（带全屏遮罩拦截底层点击）
  function showModal(scene, opts) {
    opts = opts || {};
    const cont = scene.add.container(0, 0).setDepth(opts.depth || 900);
    const mask = scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.72).setInteractive();
    const pw = opts.width || 470;
    const ph = opts.height || 360;
    const panel = scene.add.rectangle(W / 2, H / 2, pw, ph, 0x121c15, 0.99).setStrokeStyle(2.5, BTN_LINE_HI, 1);
    cont.add([mask, panel]);

    if (opts.title) {
      const title = scene.add.text(W / 2, H / 2 - ph / 2 + 40, opts.title, {
        fontSize: (opts.titleSize || 28) + 'px', color: opts.titleColor || GOLD_TEXT, fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0.5);
      cont.add(title);
    }

    const lines = opts.lines || [];
    if (lines.length) {
      const body = scene.add.text(W / 2, H / 2 - ph / 2 + (opts.title ? 88 : 40), lines.join('\n'), {
        fontSize: (opts.bodySize || 19) + 'px',
        color: '#dce6d8',
        fontFamily: FONT,
        align: 'center',
        lineSpacing: 9,
        wordWrap: { width: pw - 44, useAdvancedWrap: true }
      }).setOrigin(0.5, 0);
      cont.add(body);
    }

    const buttons = opts.buttons || [];
    const bw = buttons.length === 1 ? Math.min(320, pw - 60) : Math.min(200, Math.floor((pw - 70) / buttons.length));
    const gap = 20;
    const totalW = buttons.length * bw + Math.max(0, buttons.length - 1) * gap;
    const startX = W / 2 - totalW / 2 + bw / 2;
    const btnY = H / 2 + ph / 2 - 52;

    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      cont.closeModal = () => {};
      cont.destroy(true);
      if (typeof opts.onClose === 'function') opts.onClose();
    };
    cont.closeModal = close;

    buttons.forEach((b, i) => {
      const btn = makeButton(scene, startX + i * (bw + gap), btnY, bw, 56, b.text, {
        fontSize: b.fontSize || 20,
        primary: b.primary,
        fill: b.fill,
        line: b.line,
        onClick: () => {
          if (b.keepOpen !== true) close();
          if (typeof b.onClick === 'function') b.onClick();
        }
      });
      cont.add(btn);
    });
    return cont;
  }

  // 卡牌绘制：正方形头像、四边数字置于暗色小底牌上、名字条与所有数字底牌严格分离不重叠、左上攻值角标
  // 以下行高/半高参数由浏览器实测 Phaser Text.getBounds() 标定，保证 4 种卡牌尺寸下任意文本包围盒均不重叠
  const NUM_METRICS = {
    17: { halfH: 12.5, halfWA: 8 },
    18: { halfH: 13, halfWA: 8.5 },
    19: { halfH: 13.5, halfWA: 9 },
    20: { halfH: 14.5, halfWA: 10 },
    21: { halfH: 15.5, halfWA: 10 },
    22: { halfH: 16, halfWA: 10.5 }
  };
  const NAME_TEXT_H = { 10: 13, 11: 14, 12: 15, 13: 16, 14: 18, 15: 19, 16: 19, 17: 22, 18: 23 };

  function drawCard(scene, card, cx, cy, w, h, owner, opts) {
    opts = opts || {};
    const st = OWNER_STYLE[owner] || OWNER_STYLE.neutral;
    const cont = scene.add.container(cx, cy);
    const s = w / 100;

    const numFont = w >= 130 ? 22 : (w >= 102 ? 20 : (w >= 95 ? 18 : 17));
    const nMet = NUM_METRICS[numFont] || { halfH: numFont / 2 + 5, halfWA: numFont / 2 - 2 };
    const chipH = numFont + 6;
    const chipW = numFont + 8;
    const topY = -h / 2 + chipH / 2 + 1;
    const botY = h / 2 - chipH / 2 - 1;
    const topChipBot = topY + chipH / 2;

    const nameLen = (card.name || '').length || 1;
    const baseNameFs = w >= 130 ? 17 : (w >= 102 ? 14 : 13);
    const nameFs = nameLen >= 4 ? Math.max(10, baseNameFs - 3) : (nameLen === 3 ? Math.max(10, baseNameFs - 1) : baseNameFs);
    const nameTextH = NAME_TEXT_H[nameFs] || (nameFs + 6);
    const nameHalfH = nameTextH / 2;
    const nameH = nameTextH + 4;
    // 名字文本包围盒底部固定在底部数字文本包围盒顶部上方 3px
    const nameY = (botY - nMet.halfH - 3) - nameHalfH;
    const nameRibbonTop = nameY - nameH / 2;
    const nameRibbonBot = nameY + nameH / 2;

    const leftX = -w / 2 + chipW / 2 + 1.5;
    const rightX = w / 2 - chipW / 2 - 1.5;
    const midChipY = Math.round((topChipBot + nameRibbonTop) / 2);

    const shadow = scene.add.rectangle(3 * s, 4 * s, w, h, 0x000000, 0.45);
    const outer = scene.add.rectangle(0, 0, w, h, 0x070908, 1);
    const border = scene.add.rectangle(0, 0, w - 2, h - 2, st.fill, 1).setStrokeStyle(2, st.border, 1);

    // 中央正方形头像区域（所有头像格均为 128×128 正方形，直接等比缩放，绝不拉伸或错位）
    const sq = Math.floor(Math.min(w - 12, h * 0.68));
    const portY = Math.round((topChipBot + nameRibbonTop) / 2) - 2;
    const portraitBg = scene.add.rectangle(0, portY, sq + 2, sq + 2, 0x101410, 1).setStrokeStyle(1, 0x000000, 0.8);
    cont.add([shadow, outer, border, portraitBg]);

    let portrait = null;
    const file = CHAR_FILE[card.name];
    const frameName = 'char_' + file;
    if (file && scene.textures.exists('char_atlas') && scene.textures.get('char_atlas').has(frameName)) {
      portrait = scene.add.image(0, portY, 'char_atlas', frameName);
      portrait.setDisplaySize(sq, sq);
      portrait.setAlpha(0.96);
      cont.add(portrait);
    } else {
      // 兜底：无头像时显示姓氏占位（例如图集尚未就绪的极端情况）
      const fallback = scene.add.text(0, portY - 2, (card.name || '?').slice(0, 1), {
        fontSize: Math.round(sq * 0.5) + 'px', color: '#d8d0b0', fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0.5);
      cont.add(fallback);
    }

    // 名字条（位于头像下缘衣服区域，与上下左右数字底牌均留有间距）
    const nameW = Math.min(w - 14, sq);
    const nameRibbon = scene.add.rectangle(0, nameY, nameW, nameH, 0x040504, 0.86);
    const nameTxt = scene.add.text(0, nameY, card.name, {
      fontSize: nameFs + 'px', color: '#f4f0dc', fontFamily: FONT, fontStyle: 'bold'
    }).setOrigin(0.5);
    cont.add([nameRibbon, nameTxt]);

    // 四边数字底牌与数字（统一在名字条之后绘制，且几何上互不重叠）
    const numStyle = {
      fontSize: numFont + 'px', color: '#ffe98a', fontFamily: FONT, fontStyle: 'bold',
      stroke: '#000000', strokeThickness: Math.max(3, Math.round(numFont * 0.18))
    };
    const chipTop = scene.add.rectangle(0, topY, chipW, chipH, st.chip, 0.9);
    const chipBot = scene.add.rectangle(0, botY, chipW, chipH, st.chip, 0.9);
    const chipL = scene.add.rectangle(leftX, midChipY, chipW, chipH, st.chip, 0.9);
    const chipR = scene.add.rectangle(rightX, midChipY, chipW, chipH, st.chip, 0.9);
    const tTop = scene.add.text(0, topY, numText(card.top), numStyle).setOrigin(0.5);
    const tBot = scene.add.text(0, botY, numText(card.bottom), numStyle).setOrigin(0.5);
    const tL = scene.add.text(leftX, midChipY, numText(card.left), numStyle).setOrigin(0.5);
    const tR = scene.add.text(rightX, midChipY, numText(card.right), numStyle).setOrigin(0.5);
    cont.add([chipTop, chipBot, chipL, chipR, tTop, tBot, tL, tR]);

    // 左上角“攻”值角标（四围总和，方便快速比较强度；与等级无关）
    if (opts.showPower !== false) {
      const pFs = w >= 130 ? 12 : (w >= 102 ? 11 : 10);
      const pTxt = scene.add.text(-w / 2 + 3, -h / 2 + 2, '攻' + cardPower(card), {
        fontSize: pFs + 'px', color: '#ffd86b', fontFamily: FONT, fontStyle: 'bold', stroke: '#000000', strokeThickness: 2
      }).setOrigin(0, 0);
      const badgeBg = scene.add.rectangle(pTxt.x + pTxt.width / 2, pTxt.y + pTxt.height / 2 - 1, pTxt.width + 4, pTxt.height - 2, 0x000000, 0.68);
      cont.add([badgeBg, pTxt]);
    }

    cont.cardRef = card;
    cont.ownerRef = owner;
    cont.cardW = w;
    cont.cardH = h;
    cont.borderRect = border;
    cont.setCardOwner = function (newOwner, thick) {
      const ns = OWNER_STYLE[newOwner] || OWNER_STYLE.neutral;
      cont.ownerRef = newOwner;
      border.setFillStyle(ns.fill, 1).setStrokeStyle(thick || 2.5, ns.border, 1);
      chipTop.setFillStyle(ns.chip, 0.9);
      chipBot.setFillStyle(ns.chip, 0.9);
      chipL.setFillStyle(ns.chip, 0.9);
      chipR.setFillStyle(ns.chip, 0.9);
      return cont;
    };
    cont.setHighlight = function (mode) {
      // mode: null | 'gold' | 'red' | 'blue' | 'dim'
      if (mode === 'gold') border.setStrokeStyle(4, 0xffe066, 1);
      else if (mode === 'red') border.setStrokeStyle(4, 0xff6b57, 1);
      else if (mode === 'blue') border.setStrokeStyle(4, 0x7db4ff, 1);
      else border.setStrokeStyle(2, st.border, 1);
      return cont;
    };

    // 点击热区放在最底层 background 上，但为保证不被头像拦截，直接用置顶透明热区
    if (typeof opts.onClick === 'function') {
      const hit = scene.add.rectangle(0, 0, w, h, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerup', () => { SFX.unlock(); opts.onClick(cont); });
      cont.add(hit);
      cont.hitRect = hit;
    }
    return cont;
  }

  function showToast(scene, msg, y) {
    const t = scene.add.text(W / 2, y || 520, msg, {
      fontSize: '20px', color: '#ffe98a', fontFamily: FONT, fontStyle: 'bold',
      backgroundColor: 'rgba(0,0,0,0.82)', padding: { x: 16, y: 10 }
    }).setOrigin(0.5).setDepth(1200);
    scene.tweens.add({
      targets: t, alpha: 0, y: (y || 520) - 28, delay: 900, duration: 420,
      onComplete: () => t.destroy()
    });
    return t;
  }



  // 全局首次触摸解锁音效
  if (typeof window !== 'undefined') {
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
  }

  function showHelpModalCfg() {
    return {
      title: '玩法说明', width: 500, height: 700, titleSize: 26, bodySize: 17,
      lines: [
        '【无级别成长】没有关卡和等级，牌面四围固定不变，只靠换牌变强。',
        '【相近匹配】每批对手的全队四围总和（总攻）都与你的队伍相近。',
        '【出牌】各 5 张手牌，我方先手，轮流放进 3×3 棋盘空格。',
        '【翻牌】新牌与相邻敌牌接触的那一边数字更大，就把它翻成我方颜色（A = 10）。',
        '【计分】9 格放满后，比“场上己方牌数 + 剩余手牌数”，多者胜。',
        '【战利品】获胜后从敌方挑 1 人入队，同时选己方 1 人离队（仍是 5 人）。',
        '【胜负】平局不丢牌、连胜保留；战败只清当前连胜，队伍完整保留，可换其它队伍继续挑战。',
        '【重新组队】只有主动点备战页的“重新组队”，才会回到最初的 5 名普通士兵。'
      ],
      onClose: null,
      buttons: [{ text: '明白了', primary: true }]
    };
  }

  function layoutFiveSlots(cx, startY, rowGap, colGap) {
    // 返回 3 + 2 两排共 5 个中心坐标
    const pts = [];
    for (let i = 0; i < 3; i++) pts.push({ x: cx + (i - 1) * colGap, y: startY });
    for (let i = 0; i < 2; i++) pts.push({ x: cx + (i - 0.5) * colGap, y: startY + rowGap });
    return pts;
  }

  // ================= BootScene =================
  class BootScene extends Phaser.Scene {
    constructor() { super('BootScene'); }

    preload() {
      this.cameras.main.setBackgroundColor(BG_COLOR);
      this.add.text(W / 2, H / 2 - 40, '三国小队 · 加载中', {
        fontSize: '28px', color: GOLD_TEXT, fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0.5);
      const barBg = this.add.rectangle(W / 2, H / 2 + 14, 360, 14, 0x1a261c).setStrokeStyle(1, BTN_LINE, 1);
      const bar = this.add.rectangle(W / 2 - 178, H / 2 + 14, 1, 8, 0xe8c766).setOrigin(0, 0.5);
      this.load.on('progress', v => { bar.width = Math.max(1, 356 * v); });
      this.load.on('loaderror', file => {
        if (file && file.key === 'char_atlas') this.atlasFailed = true;
      });
      this.load.image('char_atlas', 'char_atlas.png');
      barBg.setDepth(1);
    }

    create() {
      const dom = document.getElementById('bootLoading');
      if (dom && dom.parentNode) dom.parentNode.removeChild(dom);

      if (this.textures.exists('char_atlas')) {
        const tex = this.textures.get('char_atlas');
        Object.keys(CHAR_ATLAS_CELLS).forEach(key => {
          const c = CHAR_ATLAS_CELLS[key];
          const fname = 'char_' + key;
          if (!tex.has(fname)) tex.add(fname, 0, c.x, c.y, 128, 128);
        });
      }

      loadRun();
      this.scene.start(run.pendingReward ? 'RewardScene' : 'TeamScene');
    }
  }

  // ================= TeamScene 备战主页 =================
  class TeamScene extends Phaser.Scene {
    constructor() { super('TeamScene'); }

    create() {
      if (!validNameList(run.team)) resetRun();
      if (!validNameList(run.enemy)) rerollEnemy();
      this.modal = null;
      drawSceneBg(this, 0x1b3422);
      this.buildUI();

      this.input.keyboard && this.input.keyboard.on('keydown-ESC', () => {
        if (this.modal && this.modal.closeModal) this.modal.closeModal();
        this.modal = null;
      });
    }

    openModal(cfg) {
      if (this.modal && this.modal.closeModal) this.modal.closeModal();
      this.modal = null;
      const userOnClose = cfg.onClose;
      const wrapped = Object.assign({}, cfg, {
        onClose: () => {
          this.modal = null;
          if (typeof userOnClose === 'function') userOnClose();
        }
      });
      this.modal = showModal(this, wrapped);
      return this.modal;
    }

    buildUI() {
      const pPower = teamPower(run.team);
      const ePower = teamPower(run.enemy);
      const diff = ePower - pPower;
      const tol = Math.max(3, Math.round(pPower * 0.04));
      const cmpTag = Math.abs(diff) <= tol ? '势均力敌' : (diff > 0 ? `敌方略强 +${diff}` : `敌方略弱 ${diff}`);
      const cmpColor = Math.abs(diff) <= tol ? '#a8e6a3' : (diff > 0 ? '#ffb08a' : '#9fd4ff');

      // 顶栏
      this.add.text(W / 2, 40, '三国小队', {
        fontSize: '34px', color: GOLD_TEXT, fontFamily: FONT, fontStyle: 'bold', letterSpacing: 4
      }).setOrigin(0.5);
      this.add.text(W / 2, 78, '五人成军 · 以战养战', {
        fontSize: '15px', color: '#9fb89a', fontFamily: FONT
      }).setOrigin(0.5);

      makeButton(this, 62, 42, 84, 40, '规则', {
        fontSize: 17, onClick: () => { this.openModal(showHelpModalCfg()); }
      });

      this.muteBtn = makeButton(this, 476, 42, 104, 40, muted ? '音效：关' : '音效：开', {
        fontSize: 16,
        onClick: (btn) => { btn.setLabel(toggleMute() ? '音效：关' : '音效：开'); }
      });

      // 战绩条
      const statBg = this.add.rectangle(W / 2, 116, 500, 40, 0x132017, 0.95).setStrokeStyle(1.5, 0x35523a, 1);
      this.add.text(W / 2, 116, `当前连胜 ${run.streak}   ｜   最佳连胜 ${meta.bestStreak}   ｜   累计胜场 ${meta.totalWins}`, {
        fontSize: '17px', color: '#e8d48b', fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0.5);
      statBg.setDepth(0);

      if (run.banner) {
        this.add.text(W / 2, 152, run.banner, {
          fontSize: '15px', color: '#ffd98a', fontFamily: FONT, fontStyle: 'bold'
        }).setOrigin(0.5);
        run.banner = '';
        saveRun();
      }

      // 敌方区域
      this.add.text(30, 176, '敌方小队', { fontSize: '20px', color: '#f4a0a0', fontFamily: FONT, fontStyle: 'bold' }).setOrigin(0, 0.5);
      this.add.text(158, 176, `总攻 ${ePower}`, { fontSize: '20px', color: GOLD_TEXT, fontFamily: FONT, fontStyle: 'bold' }).setOrigin(0, 0.5);
      this.add.text(512, 176, cmpTag, { fontSize: '17px', color: cmpColor, fontFamily: FONT, fontStyle: 'bold' }).setOrigin(1, 0.5);

      const eSlots = layoutFiveSlots(W / 2, 264, 156, 138);
      run.enemy.forEach((name, i) => {
        const card = cardFromName(name);
        const c = drawCard(this, card, eSlots[i].x, eSlots[i].y, 104, 144, 'ai');
        c.setAlpha(0);
        this.tweens.add({ targets: c, alpha: 1, duration: 220, delay: i * 35 });
      });

      // 中间对比行
      this.add.text(W / 2, 526, `总攻对比：我方 ${pPower}  vs  敌方 ${ePower}（差 ${diff >= 0 ? '+' : ''}${diff}）`, {
        fontSize: '17px', color: '#d4dfc8', fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0.5);

      // 我方区域
      this.add.text(30, 566, '我方小队', { fontSize: '20px', color: '#8fb8ff', fontFamily: FONT, fontStyle: 'bold' }).setOrigin(0, 0.5);
      this.add.text(158, 566, `总攻 ${pPower}`, { fontSize: '20px', color: GOLD_TEXT, fontFamily: FONT, fontStyle: 'bold' }).setOrigin(0, 0.5);
      this.add.text(512, 566, '共 5 人', { fontSize: '15px', color: '#9fb89a', fontFamily: FONT }).setOrigin(1, 0.5);

      const pSlots = layoutFiveSlots(W / 2, 654, 156, 138);
      run.team.forEach((name, i) => {
        const card = cardFromName(name);
        const c = drawCard(this, card, pSlots[i].x, pSlots[i].y, 104, 144, 'player');
        c.setAlpha(0);
        this.tweens.add({ targets: c, alpha: 1, duration: 220, delay: 80 + i * 35 });
      });

      this.add.text(W / 2, 906, '胜利：挑敌方 1 人入队换己方 1 人 ｜ 战败：队伍保留，可换对手再战', {
        fontSize: '14px', color: '#b5cbb0', fontFamily: FONT
      }).setOrigin(0.5);

      makeButton(this, W / 2, 964, 460, 78, '开始挑战', {
        fontSize: 30, primary: true, color: '#ffe98a', hiColor: BTN_LINE_HI,
        onClick: () => {
          saveRun();
          this.scene.start('BattleScene');
        }
      });

      makeButton(this, 140, 1040, 224, 48, '重新组队', {
        fontSize: 19,
        onClick: () => {
          this.openModal({
            title: '重新组队？',
            width: 470, height: 340, bodySize: 18,
            lines: [
              '战败不会自动解散队伍，本操作仅在你想重新开始时使用。',
              '确定回到最初的 5 名普通士兵吗？',
              '当前连胜与累计轮内胜场清零（最佳连胜保留）。'
            ],
            buttons: [
              { text: '取消' },
              {
                text: '回到 5 士兵', primary: true,
                onClick: () => {
                  resetRun();
                  this.scene.restart();
                }
              }
            ]
          });
        }
      });

      makeButton(this, 400, 1040, 224, 48, '换一批对手', {
        fontSize: 19,
        onClick: () => {
          rerollEnemy();
          this.scene.restart();
        }
      });
    }

  }



  // ================= BattleScene 3×3 对战 =================
  const CELL_W = 150;
  const CELL_H = 156;
  const CELL_GAP = 10;
  const BOARD_X = Math.round((W - (3 * CELL_W + 2 * CELL_GAP)) / 2); // 35
  const BOARD_Y = 262;
  const BOARD_CARD_W = 142;
  const BOARD_CARD_H = 148;
  const HAND_W = 96;
  const HAND_H = 134;
  const HAND_Y = 924;
  const AI_HAND_W = 92;
  const AI_HAND_H = 126;
  const AI_HAND_Y = 188;

  function cellCenter(i) {
    const col = i % 3, row = Math.floor(i / 3);
    return {
      x: BOARD_X + col * (CELL_W + CELL_GAP) + CELL_W / 2,
      y: BOARD_Y + row * (CELL_H + CELL_GAP) + CELL_H / 2
    };
  }

  class BattleScene extends Phaser.Scene {
    constructor() { super('BattleScene'); }

    create() {
      this.match = createMatch(run.team, run.enemy);
      this.selectedUid = null;
      this.cellViews = new Array(9).fill(null);
      this.handPViews = new Map(); // uid -> container
      this.handAViews = new Map();
      this.aiTimer = null;
      this.endTimer = null;
      this.flipTimers = [];
      this.over = false;
      this.bookkept = false;
      this.modal = null;

      drawSceneBg(this, 0x1c3324);
      this.buildBoard();
      this.buildChrome();

      // 初始手牌
      this.match.handP.forEach(c => {
        const view = drawCard(this, c, 0, HAND_Y + 30, HAND_W, HAND_H, 'player', {
          onClick: (cont) => this.onHandTap(cont.cardRef.uid)
        });
        view.setAlpha(0);
        this.handPViews.set(c.uid, view);
      });
      this.layoutPlayerHand(false);
      for (const [, v] of this.handPViews) this.tweens.add({ targets: v, alpha: 1, duration: 220 });

      this.match.handA.forEach(c => {
        const view = drawCard(this, c, 0, AI_HAND_Y - 20, AI_HAND_W, AI_HAND_H, 'ai');
        view.setAlpha(0);
        this.handAViews.set(c.uid, view);
      });
      this.layoutAIHand(false);
      for (const [, v] of this.handAViews) this.tweens.add({ targets: v, alpha: 1, duration: 220 });

      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.clearTimers());

      this.input.keyboard && this.input.keyboard.on('keydown-ESC', () => {
        if (this.over) return; // 结算弹窗必须点按钮处理，避免 ESC 关掉后无法离开结算
        if (this.modal && this.modal.closeModal) {
          this.modal.closeModal();
          this.modal = null;
        } else {
          this.openRetreatConfirm();
        }
      });

      this.refreshScore();
      this.refreshHint();
      this.updateSlotHighlights();
    }

    buildBoard() {
      this.slotGlow = [];
      const deco = this.add.graphics();
      deco.lineStyle(1, 0x3c5c42, 0.5);
      for (let i = 0; i < 9; i++) {
        const p = cellCenter(i);
        const slot = this.add.rectangle(p.x, p.y, CELL_W, CELL_H, 0x122017, 0.95)
          .setStrokeStyle(1.5, 0x315038, 1)
          .setInteractive({ useHandCursor: true });
        slot.on('pointerup', () => this.onCellTap(i));
        // 空格中心的淡雅菱形纹样
        const diamond = this.add.rectangle(p.x, p.y, 26, 26, 0x1d3323, 0.6)
          .setStrokeStyle(1, 0x3a5c42, 0.55);
        diamond.setRotation(Math.PI / 4);
        this.slotDeco = this.slotDeco || [];
        this.slotDeco.push(diamond);

        const glow = this.add.rectangle(p.x, p.y, CELL_W, CELL_H, 0xffe066, 0.08)
          .setStrokeStyle(3, 0xffe066, 0.95)
          .setVisible(false);
        this.slotGlow.push(glow);
      }
      deco.setDepth(0);
    }

    buildChrome() {
      makeButton(this, 58, 32, 84, 40, '撤退', {
        fontSize: 17,
        onClick: () => { if (!this.over) this.openRetreatConfirm(); }
      });
      this.add.text(256, 32, '小队对决', {
        fontSize: '25px', color: GOLD_TEXT, fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0.5);
      this.muteBtn = makeButton(this, 482, 32, 88, 40, muted ? '音效关' : '音效开', {
        fontSize: 14,
        onClick: (btn) => btn.setLabel(toggleMute() ? '音效关' : '音效开')
      });

      const barBg = this.add.rectangle(W / 2, 78, 500, 38, 0x132017, 0.96).setStrokeStyle(1.5, 0x35523a, 1);
      barBg.setDepth(0);
      this.scoreText = this.add.text(W / 2, 78, '', {
        fontSize: '20px', color: '#f0d47a', fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0.5);

      this.aiHandLabel = this.add.text(26, 110, '', {
        fontSize: '15px', color: '#f4a0a0', fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0, 0.5);
      this.add.text(514, 110, '敌方明牌', {
        fontSize: '13px', color: '#b98f8f', fontFamily: FONT
      }).setOrigin(1, 0.5);

      this.pHandLabel = this.add.text(26, 796, '', {
        fontSize: '15px', color: '#8fb8ff', fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0, 0.5);
      this.add.text(514, 796, '点手牌 → 点空格', {
        fontSize: '14px', color: '#9fb89a', fontFamily: FONT
      }).setOrigin(1, 0.5);

      this.hintText = this.add.text(W / 2, 772, '', {
        fontSize: '18px', color: '#ffe98a', fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0.5);

      this.add.text(W / 2, 1026, '比分 = 场上己方牌数 + 剩余手牌数（A = 10，接触边严格更大即翻牌）', {
        fontSize: '13px', color: '#8da88a', fontFamily: FONT
      }).setOrigin(0.5);
    }

    clearTimers() {
      if (this.aiTimer) { this.aiTimer.remove(false); this.aiTimer = null; }
      if (this.endTimer) { this.endTimer.remove(false); this.endTimer = null; }
      (this.flipTimers || []).forEach(t => { if (t) t.remove(false); });
      this.flipTimers = [];
    }

    refreshScore() {
      const ps = this.match.score('player');
      const as = this.match.score('ai');
      this.scoreText.setText(`我方 ${ps}   :   ${as} 敌方      连胜 ${run.streak}`);
      this.aiHandLabel.setText(`敌方手牌（${this.match.handA.length}）`);
      this.pHandLabel.setText(`我方手牌（${this.match.handP.length}）`);
    }

    refreshHint(customText, color) {
      if (customText) {
        this.hintText.setText(customText).setColor(color || '#ffe98a');
        return;
      }
      if (this.over || this.match.turn === 'over') {
        this.hintText.setText('对局结束').setColor('#e8d48b');
      } else if (this.match.turn === 'ai') {
        this.hintText.setText('对方思考中…').setColor('#f4a0a0');
      } else if (this.selectedUid !== null) {
        const c = this.match.handP.find(x => x.uid === this.selectedUid);
        this.hintText.setText(c ? `已选「${c.name}」，点击棋盘空格放置` : '请点击下方一张手牌').setColor('#ffe98a');
      } else {
        this.hintText.setText('轮到你出牌：先点选下方一张手牌').setColor('#ffe98a');
      }
    }

    handSlotX(index, count, spacing) {
      return W / 2 + (index - (count - 1) / 2) * spacing;
    }

    layoutPlayerHand(animate) {
      const hand = this.match.handP;
      const spacing = 103;
      // 清理已不在手牌中的视图（兜底）
      const alive = new Set(hand.map(c => c.uid));
      for (const [uid, v] of this.handPViews) {
        if (!alive.has(uid)) { v.destroy(true); this.handPViews.delete(uid); }
      }
      hand.forEach((c, i) => {
        const view = this.handPViews.get(c.uid);
        if (!view) return;
        const sel = c.uid === this.selectedUid && !this.over;
        const tx = this.handSlotX(i, hand.length, spacing);
        const ty = HAND_Y - (sel ? 28 : 0);
        view.setHighlight(sel ? 'gold' : null);
        this.tweens.killTweensOf(view);
        if (animate) {
          this.tweens.add({
            targets: view, x: tx, y: ty,
            scaleX: sel ? 1.08 : 1, scaleY: sel ? 1.08 : 1,
            duration: 150, ease: 'Quad.easeOut'
          });
        } else {
          view.setPosition(tx, ty).setScale(sel ? 1.08 : 1);
        }
      });
    }

    layoutAIHand(animate) {
      const hand = this.match.handA;
      const spacing = 100;
      const alive = new Set(hand.map(c => c.uid));
      for (const [uid, v] of this.handAViews) {
        if (!alive.has(uid)) { v.destroy(true); this.handAViews.delete(uid); }
      }
      hand.forEach((c, i) => {
        const view = this.handAViews.get(c.uid);
        if (!view) return;
        const tx = this.handSlotX(i, hand.length, spacing);
        this.tweens.killTweensOf(view);
        if (animate) {
          this.tweens.add({ targets: view, x: tx, y: AI_HAND_Y, duration: 180, ease: 'Quad.easeOut' });
        } else {
          view.setPosition(tx, AI_HAND_Y);
        }
      });
      this.aiHandLabel && this.refreshScore();
    }

    updateSlotHighlights() {
      if (!this.slotGlow) return;
      const show = !this.over && this.match.turn === 'player' && this.selectedUid !== null;
      this.slotGlow.forEach((g, i) => {
        const vis = show && !this.match.board[i];
        g.setVisible(vis);
        if (vis) g.setAlpha(0.65 + 0.35 * Math.sin(this.time.now / 140));
      });
    }

    update(time) {
      if (this.match && this.match.turn === 'player' && this.selectedUid !== null && !this.over) {
        this.updateSlotHighlights();
      } else if (this._wasHighlighting) {
        this.updateSlotHighlights();
      }
      this._wasHighlighting = !!(this.match && this.match.turn === 'player' && this.selectedUid !== null && !this.over);
    }

    onHandTap(uid) {
      if (this.over || this.modal || this.match.turn !== 'player') return;
      if (this.selectedUid === uid) this.selectedUid = null;
      else {
        this.selectedUid = uid;
        SFX.select();
      }
      this.layoutPlayerHand(true);
      this.refreshHint();
      this.updateSlotHighlights();
    }

    onCellTap(ci) {
      if (this.over || this.modal || this.match.turn !== 'player') return;
      if (this.match.board[ci]) {
        this.refreshHint('该格已有牌，请点击空格放置', '#ffb08a');
        this.time.delayedCall(700, () => { if (!this.over) this.refreshHint(); });
        return;
      }
      if (this.selectedUid === null) {
        this.refreshHint('请先点击下方一张我方手牌', '#ffe98a');
        this.time.delayedCall(700, () => { if (!this.over) this.refreshHint(); });
        return;
      }
      const hi = this.match.handP.findIndex(c => c.uid === this.selectedUid);
      if (hi < 0) { this.selectedUid = null; this.refreshHint(); return; }
      this.placeAndAnimate('player', hi, ci);
    }

    spawnBoardCard(cellIdx, fromAbove) {
      const entry = this.match.board[cellIdx];
      if (!entry) return null;
      const p = cellCenter(cellIdx);
      const c = drawCard(this, entry.card, p.x, fromAbove ? p.y - 120 : p.y, BOARD_CARD_W, BOARD_CARD_H, entry.owner);
      this.cellViews[cellIdx] = c;
      this.slotDeco[cellIdx].setVisible(false);
      if (fromAbove) {
        c.setAlpha(0.3);
        this.tweens.add({ targets: c, y: p.y, alpha: 1, duration: 170, ease: 'Back.easeOut' });
      } else {
        c.setScale(0.72);
        this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 160, ease: 'Back.easeOut' });
      }
      return c;
    }

    animateFlips(flippedList) {
      if (!flippedList || !flippedList.length) return;
      SFX.flip();
      flippedList.forEach((ci, idx) => {
        const t = this.time.delayedCall(60 + idx * 45, () => {
          const entry = this.match.board[ci];
          if (!entry || !this.sys.isActive()) return;
          const p = cellCenter(ci);
          if (this.cellViews[ci]) this.cellViews[ci].destroy(true);
          const c = drawCard(this, entry.card, p.x, p.y, BOARD_CARD_W, BOARD_CARD_H, entry.owner);
          this.cellViews[ci] = c;
          c.setScale(1.12, 0.15);
          this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 210, ease: 'Back.easeOut' });

          const ring = this.add.circle(p.x, p.y, 58, entry.owner === 'player' ? 0x5e8eff : 0xf07070, 0.32);
          this.tweens.add({
            targets: ring, scaleX: 1.55, scaleY: 1.55, alpha: 0, duration: 300,
            onComplete: () => ring.destroy()
          });
        });
        this.flipTimers.push(t);
      });
    }

    placeAndAnimate(owner, handIdx, cellIdx) {
      const res = this.match.place(owner, handIdx, cellIdx);
      if (!res.ok) return;

      this.selectedUid = null;
      SFX.place();
      if (owner === 'player') {
        this.spawnBoardCard(cellIdx, false);
        this.layoutPlayerHand(true);
      } else {
        this.spawnBoardCard(cellIdx, true);
        this.layoutAIHand(true);
      }
      this.animateFlips(res.flipped);
      this.refreshScore();
      this.refreshHint();
      this.updateSlotHighlights();

      if (res.over) {
        this.over = true;
        this.updateSlotHighlights();
        this.refreshHint();
        this.endTimer = this.time.delayedCall(950, () => {
          this.endTimer = null;
          this.showResult();
        });
      } else if (owner === 'player' && this.match.turn === 'ai') {
        this.aiTimer = this.time.delayedCall(680, () => {
          this.aiTimer = null;
          if (this.over || !this.sys.isActive()) return;
          this.doAiMove();
        });
      }
    }

    doAiMove() {
      if (this.over || this.match.turn !== 'ai') return;
      if (this.modal && this.modal.active) {
        this.aiTimer = this.time.delayedCall(350, () => {
          this.aiTimer = null;
          this.doAiMove();
        });
        return;
      }
      const mv = this.match.aiChoose();
      if (!mv) return;
      // placeAndAnimate 期望 handIdx，与 aiChoose 的 hi 一致
      this.placeAndAnimate('ai', mv.hi, mv.ci);
    }

    openRetreatConfirm() {
      if (this.modal && this.modal.closeModal) return;
      this.modal = showModal(this, {
        title: '撤退确认', width: 470, height: 330,
        lines: ['撤退按本场失利处理（当前连胜清零），', '但你的 5 人队伍与卡牌全部保留。', '确定要撤退吗？'],
        onClose: () => { this.modal = null; },
        buttons: [
          { text: '继续战斗' },
          {
            text: '撤退判负', line: 0xe0685c,
            onClick: () => {
              this.modal = null;
              if (this.over) return;
              this.clearTimers();
              this.over = true;
              this.selectedUid = null;
              this.layoutPlayerHand(false);
              this.updateSlotHighlights();
              const ps = this.match.score('player'), as = this.match.score('ai');
              this.match.turn = 'over';
              this.refreshScore();
              this.refreshHint('已撤退（队伍保留）', '#ff8a80');
              this.showDefeatModal(ps, as, '撤退判负');
            }
          }
        ]
      });
    }

    showResult() {
      if (!this.sys.isActive()) return;
      this.clearTimers();
      this.over = true;
      this.selectedUid = null;
      this.layoutPlayerHand(false);
      this.updateSlotHighlights();
      const out = this.match.outcome || { winner: 'draw', ps: this.match.score('player'), as: this.match.score('ai') };
      this.refreshScore();

      if (out.winner === 'player') {
        SFX.win();
        const newStreak = run.streak + 1;
        this.modal = showModal(this, {
          title: `胜利！ ${out.ps} : ${out.as}`, titleColor: '#ffe066', titleSize: 32,
          width: 480, height: 420,
          lines: [
            '我方小队赢下了这场对决！',
            `当前连胜将达 ${newStreak} 场（最佳连胜 ${Math.max(meta.bestStreak, newStreak)} 场）。`,
            '接下来从对方挑 1 人入队，再选己方 1 人离队。'
          ],
          onClose: () => { this.modal = null; },
          buttons: [{
            text: '挑选队员 · 继续', primary: true,
            onClick: () => {
              this.modal = null;
              if (!this.bookkept) {
                this.bookkept = true;
                recordWin();
              }
              this.scene.start('RewardScene');
            }
          }]
        });
      } else if (out.winner === 'draw') {
        SFX.click();
        this.modal = showModal(this, {
          title: `平局 ${out.ps} : ${out.as}`, titleColor: '#ffd98a', titleSize: 32,
          width: 480, height: 390,
          lines: [
            '双方势均力敌，队伍保持原样、不丢牌。',
            `当前连胜 ${run.streak} 场保留不变。`,
            '可以直接重打这批对手，或回备战页换一批。'
          ],
          onClose: () => { this.modal = null; },
          buttons: [
            { text: '再战一场', onClick: () => { this.modal = null; this.scene.restart(); } },
            { text: '换一批对手', primary: true, onClick: () => { this.modal = null; rerollEnemy(); this.scene.start('TeamScene'); } }
          ]
        });
      } else {
        SFX.lose();
        this.showDefeatModal(out.ps, out.as, `战败 ${out.ps} : ${out.as}`);
      }
    }

    showDefeatModal(ps, as, title) {
      if (!this.sys.isActive()) return;
      SFX.lose();
      if (!this.bookkept) {
        this.bookkept = true;
        recordLoss(); // 队伍完整保留，只清当前连胜
      }
      const keepNames = run.team.slice(0, 5).join('、');
      this.modal = showModal(this, {
        title: title || `战败 ${ps} : ${as}`, titleColor: '#ff8a80', titleSize: 31,
        width: 490, height: 440, bodySize: 18,
        lines: [
          '战败不丢牌，你的队伍完整保留！',
          `出战阵容：${keepNames}`,
          `当前连胜已清零，历史最佳连胜 ${meta.bestStreak} 场保留。`,
          '换一批实力相近的对手，或重赛本场都可以。'
        ],
        onClose: () => { this.modal = null; },
        buttons: [
          {
            text: '换一批对手', primary: true,
            onClick: () => {
              this.modal = null;
              rerollEnemy();
              this.scene.start('TeamScene');
            }
          },
          {
            text: '重赛当前对手',
            onClick: () => {
              this.modal = null;
              if (!validNameList(run.enemy)) rerollEnemy();
              saveRun();
              this.scene.restart();
            }
          }
        ]
      });
    }
  }



  // ================= RewardScene 胜利战利品（1 换 1） =================
  class RewardScene extends Phaser.Scene {
    constructor() { super('RewardScene'); }

    create() {
      if (!validNameList(run.team) || !validNameList(run.enemy)) {
        this.scene.start('TeamScene');
        return;
      }
      this.pickEnemyIdx = null;
      this.pickPlayerIdx = null;
      this.eViews = [];
      this.pViews = [];
      this.swapped = false;
      // 已在己方队伍中的同名敌方卡不可重复招入（置灰提示）；若敌方 5 人全部已在队中则允许保留原阵容直接继续
      this.ownedFlags = run.enemy.map(n => run.team.indexOf(n) >= 0);
      this.someOwned = this.ownedFlags.some(Boolean);
      this.allOwned = this.ownedFlags.every(Boolean);

      drawSceneBg(this, 0x2e2a15);

      this.add.text(W / 2, 40, '胜利战利品 · 1 换 1', {
        fontSize: '30px', color: GOLD_TEXT, fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0.5);
      this.add.text(W / 2, 82, '保持 5 人小队：从对方招入 1 人，同时丢弃己方 1 人', {
        fontSize: '16px', color: '#c2d2ba', fontFamily: FONT
      }).setOrigin(0.5);

      // 第一步：敌方 5 选 1
      this.add.text(30, 116, '① 挑 1 名敌方队员加入', {
        fontSize: '20px', color: '#ffd98a', fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0, 0.5);
      this.eStatus = this.add.text(512, 116, '未选择', {
        fontSize: '16px', color: '#b8c8b0', fontFamily: FONT
      }).setOrigin(1, 0.5);

      const eSlots = layoutFiveSlots(W / 2, 222, 152, 134);
      this.eSlots = eSlots;
      run.enemy.forEach((name, i) => {
        const view = drawCard(this, cardFromName(name), eSlots[i].x, eSlots[i].y, 104, 144, 'ai', {
          onClick: () => {
            if (this.swapped) return;
            if (this.ownedFlags[i]) {
              SFX.click();
              showToast(this, `「${name}」已在你队中，不能重复入队`, 566);
              return;
            }
            this.pickEnemyIdx = i;
            SFX.select();
            this.refreshSelection();
          }
        });
        this.eViews.push(view);
      });

      // 中间实时换牌预览
      this.sumBg = this.add.rectangle(W / 2, 510, 500, 100, 0x132017, 0.97).setStrokeStyle(2, 0x7a807a, 1);
      this.swapLine = this.add.text(W / 2, 480, '', {
        fontSize: '16px', color: '#d8e6d0', fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0.5);
      this.powLine = this.add.text(W / 2, 532, '', {
        fontSize: '21px', color: GOLD_TEXT, fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0.5);

      // 第二步：己方 5 选 1 离队
      this.add.text(30, 584, '② 选 1 名己方队员离队', {
        fontSize: '20px', color: '#8fb8ff', fontFamily: FONT, fontStyle: 'bold'
      }).setOrigin(0, 0.5);
      this.pStatus = this.add.text(512, 584, '未选择', {
        fontSize: '16px', color: '#b8c8b0', fontFamily: FONT
      }).setOrigin(1, 0.5);

      const pSlots = layoutFiveSlots(W / 2, 676, 154, 134);
      this.pSlots = pSlots;
      run.team.forEach((name, i) => {
        const view = drawCard(this, cardFromName(name), pSlots[i].x, pSlots[i].y, 104, 144, 'player', {
          onClick: () => {
            if (this.swapped) return;
            this.pickPlayerIdx = i;
            SFX.select();
            this.refreshSelection();
          }
        });
        this.pViews.push(view);
      });

      this.add.text(W / 2, 922, '小提示：数值不升级，优先换入总攻高或关键边更强的牌', {
        fontSize: '13px', color: '#9fb89a', fontFamily: FONT
      }).setOrigin(0.5);

      this.confirmBtn = makeButton(this, W / 2, 984, 460, 76, '确认交换 · 继续挑战', {
        fontSize: 27, primary: true,
        onClick: () => this.confirmSwap()
      });

      if (this.allOwned) {
        this.pStatus.setText('无需选择离队').setColor('#b8c8b0');
      }

      this.refreshSelection();

      this.input.keyboard && this.input.keyboard.on('keydown-ESC', () => {
        if (!this.swapped) showToast(this, this.allOwned ? '点击下方按钮即可保留原阵容继续' : '请完成 ① 入队 与 ② 离队 选择后确认', 924);
      });
    }

    previewTeam() {
      const arr = run.team.slice();
      if (!this.allOwned && this.pickPlayerIdx !== null && this.pickEnemyIdx !== null) {
        arr[this.pickPlayerIdx] = run.enemy[this.pickEnemyIdx];
      }
      return arr;
    }

    refreshSelection() {
      this.eViews.forEach((v, i) => {
        const sel = i === this.pickEnemyIdx;
        const owned = this.ownedFlags[i];
        v.setHighlight(sel ? 'gold' : null);
        v.setAlpha(owned ? 0.36 : (this.pickEnemyIdx === null || sel ? 1 : 0.85));
        this.tweens.add({
          targets: v, x: this.eSlots[i].x, y: this.eSlots[i].y - (sel ? 6 : 0),
          scaleX: sel ? 1.07 : 1, scaleY: sel ? 1.07 : 1, duration: 130, ease: 'Quad.easeOut'
        });
      });
      this.pViews.forEach((v, i) => {
        const drop = i === this.pickPlayerIdx;
        v.setHighlight(drop ? 'red' : null);
        v.setAlpha(drop ? 0.5 : 1);
        this.tweens.add({
          targets: v, x: this.pSlots[i].x, y: this.pSlots[i].y,
          scaleX: drop ? 0.93 : 1, scaleY: drop ? 0.93 : 1, duration: 130, ease: 'Quad.easeOut'
        });
      });

      if (this.pickEnemyIdx !== null) {
        const n = run.enemy[this.pickEnemyIdx];
        this.eStatus.setText(`已选：${n}`).setColor('#ffe066');
      } else if (this.someOwned) {
        this.eStatus.setText('暗牌已在队中，点亮牌选择').setColor('#9fb89a');
      } else {
        this.eStatus.setText('未选择（点上方卡牌）').setColor('#b8c8b0');
      }
      if (this.allOwned) {
        this.pStatus.setText('保留原阵容').setColor('#b8c8b0');
      } else if (this.pickPlayerIdx !== null) {
        const n = run.team[this.pickPlayerIdx];
        this.pStatus.setText(`离队：${n}`).setColor('#ff9b8a');
      } else {
        this.pStatus.setText('未选择（点下方卡牌）').setColor('#b8c8b0');
      }

      const pPow = teamPower(run.team);
      const newTeam = this.previewTeam();
      const newPow = teamPower(newTeam);
      const delta = newPow - pPow;
      const deltaStr = delta > 0 ? `+${delta}` : String(delta);

      if (this.allOwned) {
        this.swapLine.setText('对方 5 人均已在你队中，可保留原阵容直接继续').setColor('#d8e6d0');
        this.confirmBtn.setLabel('保留原阵容 · 继续挑战');
        this.confirmBtn.setEnabled(true);
      } else {
        this.confirmBtn.setLabel('确认交换 · 继续挑战');
        if (this.pickEnemyIdx !== null && this.pickPlayerIdx !== null) {
          const gainName = run.enemy[this.pickEnemyIdx];
          const dropName = run.team[this.pickPlayerIdx];
          const gainCard = cardFromName(gainName), dropCard = cardFromName(dropName);
          this.swapLine.setText(`离队：${dropName}(攻${cardPower(dropCard)}) → 入队：${gainName}(攻${cardPower(gainCard)})`).setColor('#e8f0dc');
          this.sumBg.setStrokeStyle(2, BTN_LINE_HI, 1);
        } else if (this.pickEnemyIdx === null && this.pickPlayerIdx === null) {
          this.swapLine.setText('请先点上方 1 张敌方亮牌，再点下方 1 张己方牌').setColor('#b8c8b0');
          this.sumBg.setStrokeStyle(2, 0x7a807a, 1);
        } else if (this.pickEnemyIdx === null) {
          this.swapLine.setText('还需第 ① 步：点上方 1 张想招入的敌方亮牌').setColor('#ffd98a');
          this.sumBg.setStrokeStyle(2, 0x7a807a, 1);
        } else {
          this.swapLine.setText('还需第 ② 步：点下方 1 名要替换离队的己方队员').setColor('#8fb8ff');
          this.sumBg.setStrokeStyle(2, 0x7a807a, 1);
        }
        this.confirmBtn.setEnabled(this.pickEnemyIdx !== null && this.pickPlayerIdx !== null);
      }

      this.powLine.setText(`队伍总攻：${pPow}  →  ${newPow}（${deltaStr}）`)
        .setColor(delta > 0 ? '#9fe89a' : (delta < 0 ? '#ffc48a' : GOLD_TEXT));
    }

    confirmSwap() {
      if (this.swapped) return;
      if (this.allOwned) {
        this.swapped = true;
        this.confirmBtn.setEnabled(false);
        run.pendingReward = false;
        rerollEnemy();
        run.banner = '对方全员已在队中，本次保留原阵容继续';
        saveRun();
        SFX.win();
        this.scene.start('TeamScene');
        return;
      }
      if (this.pickEnemyIdx === null || this.pickPlayerIdx === null || this.ownedFlags[this.pickEnemyIdx]) {
        showToast(this, '需选好未拥有的入队牌与离队牌各 1 张', 924);
        return;
      }
      this.swapped = true;
      this.confirmBtn.setEnabled(false);

      const gainName = run.enemy[this.pickEnemyIdx];
      const dropName = run.team[this.pickPlayerIdx];
      const newTeam = run.team.slice();
      newTeam[this.pickPlayerIdx] = gainName;
      run.team = newTeam.slice(0, 5); // 严格保持 5 人且无重复同名
      run.pendingReward = false;
      rerollEnemy(); // 内部会 saveRun()，按新队伍总攻匹配下一批对手
      run.banner = `招入「${gainName}」替换「${dropName}」，新对手已匹配`;
      saveRun();
      SFX.win();
      this.scene.start('TeamScene');
    }
  }

  // ================= Phaser 启动 =================
  const config = {
    type: Phaser.AUTO,
    parent: 'game',
    width: W,
    height: H,
    backgroundColor: BG_COLOR,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    input: {
      mouse: true,
      touch: true,
      activePointers: 3
    },
    scene: [BootScene, TeamScene, BattleScene, RewardScene]
  };

  loadMeta();
  const game = new Phaser.Game(config);
  window.__simpleGame = game;

  // 自检/调试接口（仅用于验证与控制台调试，不参与关卡或等级逻辑）
  window.SimpleTT = {
    W, H,
    START_TEAM: START_TEAM.slice(),
    TROOP_NAMES: TROOP_NAMES.slice(),
    ALL_NAMES: ALL_NAMES.slice(),
    cardFromName,
    cardPower,
    teamPower,
    rollOpponentNames,
    createMatch,
    getRun: () => ({
      team: run.team.slice(), enemy: run.enemy.slice(),
      streak: run.streak, wins: run.wins, pendingReward: !!run.pendingReward
    }),
    getMeta: () => ({ bestStreak: meta.bestStreak, totalWins: meta.totalWins }),
    resetRun: () => { resetRun(); },
    rerollEnemy: () => { rerollEnemy(); },
    recordWin: () => { recordWin(); },
    recordLoss: () => { recordLoss(); },
    saveRun: () => saveRun(),
    loadRun: () => loadRun(),
    SAVE_KEY, META_KEY
  };
})();
