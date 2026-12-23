local Levels = require("levels")

local DEBUG = rawget(_G, "DEBUG_MODE") == true

-- layout
local W, H = 1000, 760
local CELL_W, CELL_H = 120, 140
local GAP = 10
local BOARD_X, BOARD_Y = 310, 150
local HAND_W, HAND_H = 100, 133
local HAND_TOP_Y = 10
local HAND_BOTTOM_Y = H - HAND_H - 28

local CELL_NAMES = {"并州", "冀州", "幽州", "豫州", "兖州", "徐州", "益州", "荆州", "扬州"}

local DIRS = {
    {dx = 0, dy = -1, side = "top"},
    {dx = -1, dy = 0, side = "left"},
    {dx = 1, dy = 0, side = "right"},
    {dx = 0, dy = 1, side = "bottom"},
}
local OPP = {top = "bottom", left = "right", right = "left", bottom = "top"}

local GENERAL_LEVEL = {
    ['朱灵']=3,['路招']=3,['纪灵']=3,['张勋']=2,['陈纪']=2,['雷薄']=2,['陈兰']=2,['韩暹']=2,
    ['典韦']=8,['许褚']=7,['夏侯惇']=7,['夏侯渊']=6,['李典']=5,['乐进']=5,['于禁']=6,['曹洪']=5,['曹仁']=6,
    ['吕布']=9,['陈宫']=4,['张辽']=7,['高顺']=6,['袁术']=2,
    ['简雍']=3,['孙乾']=3,['糜竺']=3,['护卫']=2,
    ['颜良']=7,['文丑']=7,['孔秀']=4,['韩福']=5,['孟坦']=4,['卞喜']=4,['王植']=4,['秦琪']=5,
    ['赵云']=8,['诸葛亮']=9,['徐庶']=7,['庞统']=8,['法正']=7,['黄忠']=8,['魏延']=7,
    ['周仓']=6,['关平']=6,['廖化']=5,['鲁肃']=5,['周瑜']=8,['黄盖']=7,['程普']=6,
    ['韩当']=6,['蒋钦']=6,['甘宁']=8,['凌统']=7,['周泰']=7,
    ['满宠']=6,['吕常']=5,['庞德']=8,['马良']=5,['王甫']=5,['董超']=4,['董衡']=4,
    ['陆逊']=9,['朱然']=7,['徐盛']=7,['潘璋']=6,['黄权']=5,['吴班']=5,['冯习']=5,['张南']=5,
    ['邢道荣']=5,['刘度']=3,['赵范']=3,['陈应']=4,['鲍隆']=4,['金旋']=4,['巩志']=4,['韩玄']=4,
    ['张鲁']=6,['张任']=7,['刘循']=4,['严颜']=7,['马超']=9,['马岱']=7,['刘璋']=4,
    ['姜维']=8,['张苞']=8,['关兴']=8,['王平']=6,['马谡']=5,['张郃']=8,['司马懿']=9,['司马师']=7,['司马昭']=7,
    ['杨仪']=5,['张翼']=5,['夏侯霸']=6,['诸葛瞻']=6,['曹操']=9,['蔡瑁']=5,['张允']=5,
    ['夏侯杰']=4,['徐晃']=7,['张松']=4,
    ['貂蝉']=7,['孙尚香']=7,['大乔']=6,['小乔']=7,['甄姬']=6,['蔡文姬']=5,
    ['黄月英']=8,['祝融夫人']=7,['吴苋']=4,['关银屏']=7,['卞夫人']=4,['吴国太']=5,
}

local CORE_NAMES = {"刘备", "关羽", "张飞", "赵云", "诸葛亮"}

local DEPART_AFTER = {
    ['张飞'] = 10,
    ['关羽'] = 10,
    ['刘备'] = 11,
    ['诸葛亮'] = 12,
}

local function isBattleStage(stage)
    return stage and (stage.type == "battle" or (stage.type == nil and stage.enemies ~= nil))
end

local function isStoryStage(stage)
    return stage and not isBattleStage(stage)
end

local function stageIndexForBattle(pack, n)
    if not pack or not pack.stages then return 1 end
    local count = 0
    for i, stage in ipairs(pack.stages) do
        if isBattleStage(stage) then
            count = count + 1
            if count >= (n or 1) then return i end
        end
    end
    return math.max(1, #pack.stages)
end

local function defaultG()
    return {
        big = 1,
        stage = 1,
        pLevels = {
            ['刘备'] = 3, ['关羽'] = 3, ['张飞'] = 3,
            ['赵云'] = 3, ['诸葛亮'] = 3,
        },
        selectedCao = nil,
        tutorial1Done = false,
    }
end

local function saveGame(G)
    local lines = { "VER:3", tostring(G.big), tostring(G.stage) }
    for k, v in pairs(G.pLevels) do lines[#lines + 1] = k .. ":" .. v end
    if G.selectedCao then lines[#lines + 1] = "CAO:" .. table.concat(G.selectedCao, ",") end
    if G.tutorial1Done then lines[#lines + 1] = "TUT1:1" end
    love.filesystem.write("save.txt", table.concat(lines, "\n"))
end

local function loadGame()
    if not love.filesystem.getInfo("save.txt") then return nil end
    local content = love.filesystem.read("save.txt")
    local g = defaultG()
    local saveVer = 0
    for line in content:gmatch("[^\r\n]+") do
        local ver = line:match("^VER:(%d+)$")
        if ver then
            saveVer = tonumber(ver)
        elseif line == "TUT1:1" then
            g.tutorial1Done = true
        elseif line:match("^CAO:") then
            local rest = line:sub(5)
            g.selectedCao = {}
            for name in rest:gmatch("[^,]+") do g.selectedCao[#g.selectedCao + 1] = name end
        elseif line:match(":") then
            local k, v = line:match("^(.-):(%d+)$")
            if k and v then g.pLevels[k] = tonumber(v) end
        end
    end
    local idx = 0
    for line in content:gmatch("[^\r\n]+") do
        if not line:match(":") then
            idx = idx + 1
            if idx == 1 then g.big = tonumber(line) or 1
            elseif idx == 2 then g.stage = tonumber(line) or 1 end
        end
    end
    if saveVer < 2 then
        if g.big == 10 then g.big = 12
        elseif g.big == 11 then g.big = 13 end
    end
    if not content:find("赵云:", 1, true) then
        g.pLevels['赵云'] = math.min(10, 3 + math.max(0, g.big - 1))
    end
    if not content:find("诸葛亮:", 1, true) then
        g.pLevels['诸葛亮'] = math.min(10, 3 + math.max(0, g.big - 1))
    end
    if not Levels[g.big] then g.big = 1; g.stage = 1 end
    local pack = Levels[g.big]
    if saveVer < 3 then
        g.stage = stageIndexForBattle(pack, g.stage)
    end
    local maxStages = (pack.stages and #pack.stages) or 1
    if not pack.stages or not pack.stages[g.stage] then
        if (g.stage or 1) > maxStages and Levels[g.big + 1] then
            g.big = g.big + 1
            g.stage = 1
        else
            g.stage = math.max(1, math.min(g.stage or 1, maxStages))
        end
    end
    return g
end

local function currentPack(G)
    return Levels[G.big]
end

local function battleOrdinal(pack, stageIndex)
    if not pack or not pack.stages then return 1 end
    local n = 0
    for i = 1, math.min(stageIndex or 1, #pack.stages) do
        if isBattleStage(pack.stages[i]) then n = n + 1 end
    end
    return math.max(1, n)
end

local function cardLevel(name, G)
    if G.pLevels[name] then return G.pLevels[name] end
    if GENERAL_LEVEL[name] then return GENERAL_LEVEL[name] end
    local ord = battleOrdinal(currentPack(G), G.stage or 1)
    return math.min(10, 1 + (G.big or 1) + math.floor((ord - 1) / 2))
end

local function levelUpCore(G)
    for _, name in ipairs(CORE_NAMES) do
        local last = DEPART_AFTER[name]
        if not last or G.big <= last then
            G.pLevels[name] = math.min(10, (G.pLevels[name] or 1) + 1)
        end
    end
end

local function enemyLevel(name, G)
    local lvl = cardLevel(name, G)
    if GENERAL_LEVEL[name] then
        lvl = lvl + math.floor(((G.big or 1) - 1) / 4)
    end
    return math.min(10, math.max(1, lvl))
end

local function levelConfig(G, stageIndex)
    local pack = currentPack(G)
    if not pack then return nil end
    local stage = pack.stages and pack.stages[stageIndex]
    if not isBattleStage(stage) then return nil end
    return {
        title = pack.title,
        sub = stage.sub,
        enemies = stage.enemies,
        player = stage.player,
        female = stage.female,
        enemyStats = stage.enemyStats,
        bgm = stage.bgm or pack.bgm,
        bgms = stage.bgms or pack.bgms,
        storyBgm = stage.storyBgm or pack.storyBgm,
        storyBgms = stage.storyBgms or pack.storyBgms,
    }
end

local ELEMENT_LIST = {"None", "Fire", "Water", "Earth", "Wind"}

local function nameHash(name)
    local h = 7
    for i = 1, #name do
        h = (h * 131 + name:byte(i)) % 1000003
    end
    return h
end

local function fallbackCard(name, lvl)
    local h = nameHash(name)
    local base = 2 + (h % 4) + math.floor(lvl / 2)
    local function side(seed)
        local v = base + (math.floor(h / seed) % 3) - 1
        return math.max(1, math.min(10, v))
    end
    return {
        name = name,
        level = lvl,
        top = side(1),
        left = side(7),
        right = side(13),
        bottom = side(29),
        element = ELEMENT_LIST[(h % #ELEMENT_LIST) + 1],
    }
end

local function cardAt(name, lvl, pack)
    lvl = math.min(10, math.max(1, lvl))
    local stats = pack and pack.cardStats and pack.cardStats[name]
    local src = (stats and stats[tostring(lvl)]) or fallbackCard(name, lvl)
    local c = {}
    for k, v in pairs(src) do c[k] = v end
    c._frame = math.random(8)
    return c
end

-- A battle roster entry may be either "武将名" or {name = "武将名", level = 5}.
local function rosterCard(entry)
    if type(entry) == "table" then
        return entry.name, entry.level
    end
    return entry, nil
end

-- state
local G = nil
local board = {}
local cellElem = {}
local handP, handA = {}, {}
local turn = "player"
local selected = nil
local aiTimer = 0
local animTime = 0
local result = nil
local nextG = nil
local bigClear = nil
local confirmExit = false
local introConfirmExit = false
local settingsOpen = false
local currentCfg = nil
local scene = "intro"
local buttons = {}
local selectedCao = {}
local selectedFemale = nil
local storyText = ""
local storyScroll = 0
local storyMaxScroll = 0
local storyMusicCfg = nil
local storyLinesList = {}
local storyLineIndex = 1
local storyDialogMode = false
local handHoverScale = { player = {}, ai = {} }
local tutorial = nil -- {step, ...} for 1-1 teaching
local bgm = nil
local storyBgm = nil
local levelBgm = nil
local bgmCache = {}
local masterVolume = 0.5
local lang = nil -- "zh" | "en"
local langChoosing = false

local function applyVolume()
    for _, src in pairs(bgmCache) do src:setVolume(masterVolume) end
    if bgm then bgm:setVolume(masterVolume) end
    if storyBgm then storyBgm:setVolume(masterVolume) end
    if levelBgm then levelBgm:setVolume(masterVolume) end
end

local function setMasterVolume(v)
    masterVolume = math.max(0, math.min(1, v))
    applyVolume()
    pcall(love.filesystem.write, "volume.txt", tostring(masterVolume))
end
local introBg = nil
local storyBg = nil
local storyBgCache = {}
local levelBgs = {}
local levelBgFiles = { 
    [1] = "levels/level1.png", 
    [2] = "levels/level2.png",
    [3] = "levels/level3.png",
    [4] = "levels/level4.png",
    [5] = "levels/level5.png",
    [6] = "levels/level6.png",
    [7] = "levels/level7.png",
    [8] = "levels/level8.png",
    [9] = "levels/level9.png",
    [10] = "levels/level10.png",
    [11] = "levels/level11.png",
    [12] = "levels/level12.png", 
    [13] = "levels/level13.png"
}
local charImgs = {}
local charAtlas = nil
local CHAR_ATLAS_CELL = 128
local charAtlasCells = {
    ["bianxi"] = {x=0,y=0}, ["bingshi"] = {x=128,y=0}, ["bubing"] = {x=256,y=0}, ["caimao"] = {x=384,y=0}, ["caocao"] = {x=512,y=0}, ["caohong"] = {x=640,y=0}, ["caoren"] = {x=768,y=0}, ["chengpu"] = {x=896,y=0}, ["chenji"] = {x=1024,y=0}, ["chenlan"] = {x=1152,y=0}, ["chensun"] = {x=1280,y=0}, ["chenying"] = {x=1408,y=0},
    ["daofushou"] = {x=0,y=128}, ["daozei"] = {x=128,y=128}, ["dianwei"] = {x=256,y=128}, ["dongchao"] = {x=384,y=128}, ["dongcheng"] = {x=512,y=128}, ["dongheng"] = {x=640,y=128}, ["fazheng"] = {x=768,y=128}, ["fengxi"] = {x=896,y=128}, ["ganning"] = {x=1024,y=128}, ["gongshou"] = {x=1152,y=128}, ["gongzhi"] = {x=1280,y=128}, ["guanping"] = {x=1408,y=128},
    ["guanxing"] = {x=0,y=256}, ["guanyu"] = {x=128,y=256}, ["handang"] = {x=256,y=256}, ["hanfu"] = {x=384,y=256}, ["hanxian"] = {x=512,y=256}, ["hanxuan"] = {x=640,y=256}, ["huanggai"] = {x=768,y=256}, ["huangzhong"] = {x=896,y=256}, ["huwei"] = {x=1024,y=256}, ["jiangqin"] = {x=1152,y=256}, ["jiangwei"] = {x=1280,y=256}, ["jianyong"] = {x=1408,y=256},
    ["jiling"] = {x=0,y=384}, ["jinxuan"] = {x=128,y=384}, ["kongxiu"] = {x=256,y=384}, ["kuaiyue"] = {x=384,y=384}, ["leibo"] = {x=512,y=384}, ["lejin"] = {x=640,y=384}, ["lengbao"] = {x=768,y=384}, ["liaohua"] = {x=896,y=384}, ["lidian"] = {x=1024,y=384}, ["lingtong"] = {x=1152,y=384}, ["liubei"] = {x=1280,y=384}, ["liudu"] = {x=1408,y=384},
    ["liuxun"] = {x=0,y=512}, ["liuzhang"] = {x=128,y=512}, ["lusu"] = {x=256,y=512}, ["luxun"] = {x=384,y=512}, ["luzhao"] = {x=512,y=512}, ["lvchang"] = {x=640,y=512}, ["lvmeng"] = {x=768,y=512}, ["machao"] = {x=896,y=512}, ["madai"] = {x=1024,y=512}, ["maliang"] = {x=1152,y=512}, ["manchong"] = {x=1280,y=512}, ["masu"] = {x=1408,y=512},
    ["mengtan"] = {x=0,y=640}, ["mifang"] = {x=128,y=640}, ["mizhu"] = {x=256,y=640}, ["nushou"] = {x=384,y=640}, ["pangde"] = {x=512,y=640}, ["pangtong"] = {x=640,y=640}, ["panzhang"] = {x=768,y=640}, ["qibing"] = {x=896,y=640}, ["qinqi"] = {x=1024,y=640}, ["shanzei"] = {x=1152,y=640}, ["shuijun"] = {x=1280,y=640}, ["simashi"] = {x=1408,y=640},
    ["simawei"] = {x=0,y=768}, ["simayi"] = {x=128,y=768}, ["simazhao"] = {x=256,y=768}, ["sunjian"] = {x=384,y=768}, ["sunqian"] = {x=512,y=768}, ["sunquan"] = {x=640,y=768}, ["wangfu"] = {x=768,y=768}, ["wangping"] = {x=896,y=768}, ["wangzhi"] = {x=1024,y=768}, ["weiyan"] = {x=1152,y=768}, ["wenchou"] = {x=1280,y=768}, ["wuban"] = {x=1408,y=768},
    ["xiahoudun"] = {x=0,y=896}, ["xiahoujie"] = {x=128,y=896}, ["xiahouyuan"] = {x=256,y=896}, ["xingdaorong"] = {x=384,y=896}, ["xuchu"] = {x=512,y=896}, ["xuhuang"] = {x=640,y=896}, ["xusheng"] = {x=768,y=896}, ["xushu"] = {x=896,y=896}, ["yanghuai"] = {x=1024,y=896}, ["yanliang"] = {x=1152,y=896}, ["yanyan"] = {x=1280,y=896}, ["yuanshao"] = {x=1408,y=896},
    ["yuanshu"] = {x=0,y=1024}, ["yujing"] = {x=128,y=1024}, ["zhangbao"] = {x=256,y=1024}, ["zhangfei"] = {x=384,y=1024}, ["zhanghe"] = {x=512,y=1024}, ["zhangliao"] = {x=640,y=1024}, ["zhangnan"] = {x=768,y=1024}, ["zhangren"] = {x=896,y=1024}, ["zhangwu"] = {x=1024,y=1024}, ["zhangxun"] = {x=1152,y=1024}, ["zhangyun"] = {x=1280,y=1024}, ["zhaofan"] = {x=1408,y=1024},
    ["zhaoyun"] = {x=0,y=1152}, ["zhoucang"] = {x=128,y=1152}, ["zhoutai"] = {x=256,y=1152}, ["zhouyu"] = {x=384,y=1152}, ["zhugeliang"] = {x=512,y=1152}, ["zhugezhan"] = {x=640,y=1152}, ["zhuling"] = {x=768,y=1152}, ["zhuran"] = {x=896,y=1152},
}
local charNameMap = {
    ["刘备"] = "liubei",
    ["关羽"] = "guanyu",
    ["张飞"] = "zhangfei",
    ["赵云"] = "zhaoyun",
    ["诸葛亮"] = "zhugeliang",
    ["曹操"] = "caocao",
    ["曹仁"] = "caoren",
    ["袁术"] = "yuanshu",
    ["袁绍"] = "yuanshao",
    ["黄忠"] = "huangzhong",
    ["魏延"] = "weiyan",
    ["庞统"] = "pangtong",
    ["廖化"] = "liaohua",
    ["周仓"] = "zhoucang",
    ["孙坚"] = "sunjian",
    ["文丑"] = "wenchou",
    ["颜良"] = "yanliang",
    ["蔡瑁"] = "caimao",
    ["司马徽"] = "simawei",
    ["司马微"] = "simawei",
    ["于禁"] = "yujing",
    ["张辽"] = "zhangliao",
    ["徐晃"] = "xuhuang",
    ["雷薄"] = "leibo",
    ["周瑜"] = "zhouyu",
    ["姜维"] = "jiangwei",
    ["孙权"] = "sunquan",
    ["法正"] = "fazheng",
    ["糜芳"] = "mifang",
    ["路招"] = "luzhao",
    ["兵士"] = "bingshi",
    ["刀斧手"] = "daofushou",
    ["山贼"] = "shanzei",
    ["步兵"] = "bubing",
    ["水军"] = "shuijun",
    ["骑兵"] = "qibing",
    ["陈纪"] = "chenji",
    ["陈兰"] = "chenlan",
    ["韩暹"] = "hanxian",
    ["纪灵"] = "jiling",
    ["张勋"] = "zhangxun",
    ["李典"] = "lidian",
    ["夏侯惇"] = "xiahoudun",
    ["夏侯渊"] = "xiahouyuan",
    ["盗贼"] = "daozei",
    ["弓手"] = "gongshou",
    ["护卫"] = "huwei",
    ["典韦"] = "dianwei",
    ["孔秀"] = "kongxiu",
    ["刘璋"] = "liuzhang",
    ["马超"] = "machao",
    ["马岱"] = "madai",
    ["司马师"] = "simashi",
    ["司马懿"] = "simayi",
    ["司马昭"] = "simazhao",
    ["许褚"] = "xuchu",
    ["严颜"] = "yanyan",
    ["张任"] = "zhangren",
    ["关平"] = "guanping",
    ["关兴"] = "guanxing",
    ["马良"] = "maliang",
    ["马谡"] = "masu",
    ["曹洪"] = "caohong",
    ["程普"] = "chengpu",
    ["董衡"] = "dongheng",
    ["巩志"] = "gongzhi",
    ["韩当"] = "handang",
    ["韩玄"] = "hanxuan",
    ["黄盖"] = "huanggai",
    ["蒋钦"] = "jiangqin",
    ["金旋"] = "jinxuan",
    ["凌统"] = "lingtong",
    ["刘度"] = "liudu",
    ["刘循"] = "liuxun",
    ["鲁肃"] = "lusu",
    ["陆逊"] = "luxun",
    ["吕蒙"] = "lvmeng",
    ["庞德"] = "pangde",
    ["夏侯杰"] = "xiahoujie",
    ["邢道荣"] = "xingdaorong",
    ["徐庶"] = "xushu",
    ["张苞"] = "zhangbao",
    ["张郃"] = "zhanghe",
    ["张允"] = "zhangyun",
    ["赵范"] = "zhaofan",
    ["周泰"] = "zhoutai",
    ["诸葛瞻"] = "zhugezhan",
    ["乐进"] = "lejin",
    ["冯习"] = "fengxi",
    ["卞喜"] = "bianxi",
    ["吕常"] = "lvchang",
    ["吴班"] = "wuban",
    ["孙乾"] = "sunqian",
    ["孟坦"] = "mengtan",
    ["张南"] = "zhangnan",
    ["张武"] = "zhangwu",
    ["徐盛"] = "xusheng",
    ["朱灵"] = "zhuling",
    ["朱然"] = "zhuran",
    ["满宠"] = "manchong",
    ["潘璋"] = "panzhang",
    ["王平"] = "wangping",
    ["王植"] = "wangzhi",
    ["王甫"] = "wangfu",
    ["甘宁"] = "ganning",
    ["秦琪"] = "qinqi",
    ["简雍"] = "jianyong",
    ["糜竺"] = "mizhu",
    ["董承"] = "dongcheng",
    ["董超"] = "dongchao",
    ["蒯越"] = "kuaiyue",
    ["陈孙"] = "chensun",
    ["陈应"] = "chenying",
    ["韩福"] = "hanfu",
    ["冷苞"] = "lengbao",
    ["弩手"] = "nushou",
    ["杨怀"] = "yanghuai",
}

local function getCharImg(name)
    if charImgs[name] ~= nil then
        if charImgs[name] == false then return nil, nil end
        return charAtlas, charImgs[name]
    end
    local base = charNameMap[name]
    local cell = base and charAtlasCells[base]
    if not cell then
        charImgs[name] = false
        return nil, nil
    end
    charImgs[name] = love.graphics.newQuad(cell.x, cell.y, CHAR_ATLAS_CELL, CHAR_ATLAS_CELL,
        charAtlas:getWidth(), charAtlas:getHeight())
    return charAtlas, charImgs[name]
end

local function getStoryBg(path)
    if type(path) ~= "string" or path == "" then return nil end
    if storyBgCache[path] ~= nil then
        return storyBgCache[path] or nil
    end
    if not love.filesystem.getInfo(path) then
        storyBgCache[path] = false
        return nil
    end
    local ok, image = pcall(love.graphics.newImage, path)
    if ok and image then
        storyBgCache[path] = image
        return image
    end
    storyBgCache[path] = false
    return nil
end

-- fonts
local fontNum, fontName, fontUI, fontTitle, fontSmall

local function loadCJK(size)
    local bundled = {"wqy-microhei.ttc", "msyh.ttc", "simhei.ttf", "NotoSansSC-Regular.otf"}
    for _, name in ipairs(bundled) do
        if love.filesystem.getInfo(name) then
            local ok, f = pcall(love.graphics.newFont, name, size)
            if ok and f then return f end
        end
    end
    local names = {"msyh.ttc", "msyh.ttf", "simhei.ttf", "simsun.ttc"}
    local fontDirs = {
        (os.getenv("WINDIR") or "C:/Windows") .. "/Fonts",
        "/usr/share/fonts",
        "/usr/local/share/fonts",
    }
    for _, dir in ipairs(fontDirs) do
        if love.filesystem.mount(dir, "sysfonts") then
            for _, name in ipairs(names) do
                local path = "sysfonts/" .. name
                if love.filesystem.getInfo(path) then
                    local ok, f = pcall(love.graphics.newFont, path, size)
                    if ok and f then return f end
                end
            end
        end
    end
    for _, dir in ipairs(fontDirs) do
        for _, name in ipairs(names) do
            local full = dir .. "/" .. name
            local fh = io.open(full, "rb")
            if fh then
                local bytes = fh:read("*a")
                fh:close()
                local ok, f = pcall(love.data.newFileData, bytes, name)
                if ok then
                    local ok2, font = pcall(love.graphics.newFont, f, size)
                    if ok2 and font then return font end
                end
            end
        end
    end
    return love.graphics.newFont(size)
end

local function loadBoldCJK(size)
    local bundled = {"msyhbd.ttc", "simhei.ttf", "NotoSansSC-Bold.otf", "NotoSerifSC-Bold.otf"}
    for _, name in ipairs(bundled) do
        if love.filesystem.getInfo(name) then
            local ok, f = pcall(love.graphics.newFont, name, size)
            if ok and f then return f end
        end
    end
    local dirs = {
        (os.getenv("WINDIR") or "C:/Windows") .. "/Fonts",
        "/usr/share/fonts", "/usr/local/share/fonts",
    }
    local names = {"msyhbd.ttc", "simhei.ttf", "NotoSansCJK-Bold.ttc", "NotoSansSC-Bold.otf", "NotoSerifCJK-Bold.ttc"}
    for _, dir in ipairs(dirs) do
        if love.filesystem.mount(dir, "boldfonts") then
            for _, name in ipairs(names) do
                local path = "boldfonts/" .. name
                if love.filesystem.getInfo(path) then
                    local ok, f = pcall(love.graphics.newFont, path, size)
                    if ok and f then return f end
                end
            end
        end
    end
    return loadCJK(size)
end

local function cellRect(i)
    local col = (i - 1) % 3
    local row = math.floor((i - 1) / 3)
    local x = BOARD_X + col * (CELL_W + GAP)
    local y = BOARD_Y + row * (CELL_H + GAP)
    return x, y, CELL_W, CELL_H
end

local function cellAt(mx, my)
    for i = 1, 9 do
        local x, y, w, h = cellRect(i)
        if mx >= x and mx <= x + w and my >= y and my <= y + h then return i end
    end
end

local function sideValue(card, side, cellIdx)
    return card[side]
end

local function stateCardToken(card)
    return string.format("%d,%d,%d,%d", card.top or 0, card.bottom or 0, card.left or 0, card.right or 0)
end

local function printState()
    if not DEBUG or not G or not currentCfg then return end
    local boardTokens = {}
    for i = 1, 9 do
        local cell = board[i]
        if cell then
            local owner = (cell.owner == "player") and 0 or 1
            local c = cell.card
            boardTokens[i] = string.format("%d:%d,%d,%d,%d", owner, c.top or 0, c.bottom or 0, c.left or 0, c.right or 0)
        else
            boardTokens[i] = "_"
        end
    end
    local p0, p1 = {}, {}
    for _, card in ipairs(handP) do p0[#p0 + 1] = stateCardToken(card) end
    for _, card in ipairs(handA) do p1[#p1 + 1] = stateCardToken(card) end
    local t = (turn == "ai") and 1 or 0
    local line = string.format("STATE|%d|%s|%s|%s|big=%d|small=%d|stage=%d",
        t, table.concat(boardTokens, ";"), table.concat(p0, ";"), table.concat(p1, ";"),
        G.big or 0, battleOrdinal(currentPack(G), G.stage or 1), G.stage or 0)
    if io and io.stdout then
        io.stdout:write(line .. "\n")
        io.stdout:flush()
    else
        io.write(line .. "\n")
        io.flush()
    end
end

local function isTutorialBattle()
    if not G or G.tutorial1Done then return false end
    local pack = currentPack(G)
    return (G.big or 1) == 1 and battleOrdinal(pack, G.stage or 1) == 1
end

local function tutorialStart()
    tutorial = {
        step = 1,
        msg = "教学：你先出牌。先点下方发光的手牌，再点棋盘上发光的格子出牌。",
        msg2 = "第1步：把第一张牌放到中间格子，熟悉出牌方式。接着 AI 会出牌，我们再学翻转。",
        hintCell = 5,
        hintHand = 1,
        targetCell = nil,
        flipped = false,
        done = false,
    }
end

local function tutorialFinish()
    if tutorial then tutorial.done = true end
    if G then G.tutorial1Done = true; saveGame(G) end
end

local function tutorialSuggestedMove()
    -- find a player hand card + empty cell adjacent to an AI card that will flip it
    local best = nil
    for hi = 1, #handP do
        local card = handP[hi]
        for ci = 1, 9 do
            if not board[ci] then
                local col, row = (ci - 1) % 3, math.floor((ci - 1) / 3)
                for _, d in ipairs(DIRS) do
                    local nc, nr = col + d.dx, row + d.dy
                    if nc >= 0 and nc <= 2 and nr >= 0 and nr <= 2 then
                        local ni = nr * 3 + nc + 1
                        local occ = board[ni]
                        if occ and occ.owner == "ai" then
                            if sideValue(card, d.side, ci) > sideValue(occ.card, OPP[d.side], ni) then
                                return {hand=hi, cell=ci, target=ni}
                            end
                        end
                    end
                end
                if not best then best = {hand=hi, cell=ci, target=nil} end
            end
        end
    end
    return best
end

local function newMatch()
    buttons = {}
    board = {}
    for i = 1, 9 do board[i] = nil end
    result = nil
    nextG = nil
    bigClear = nil
    confirmExit = false
    tutorial = nil
    currentCfg = levelConfig(G, G.stage)
    if not currentCfg then
        G.stage = stageIndexForBattle(currentPack(G), 1)
        currentCfg = levelConfig(G, G.stage)
    end
    local playerNames = (currentCfg.player and #currentCfg.player > 0) and currentCfg.player or {"刘备", "关羽", "张飞", "朱灵", "路招"}
    local names = {}
    for _, name in ipairs(playerNames) do names[#names + 1] = name end
    if selectedFemale and currentCfg.female then
        local valid = false
        for _, name in ipairs(currentCfg.female) do
            if name == selectedFemale then valid = true break end
        end
        if valid then
            local already = false
            for _, entry in ipairs(names) do
                local name = rosterCard(entry)
                if name == selectedFemale then already = true break end
            end
            if not already then
                if #names == 0 then names[1] = selectedFemale else names[#names] = selectedFemale end
            end
        end
    end
    handP, handA = {}, {}
    local pack = currentPack(G)
    for _, entry in ipairs(names) do
        local name, level = rosterCard(entry)
        handP[#handP + 1] = cardAt(name, level or cardLevel(name, G), pack)
    end
    for _, entry in ipairs(currentCfg.enemies) do
        local name, level = rosterCard(entry)
        local c = cardAt(name, level or enemyLevel(name, G), pack)
        local ov = currentCfg.enemyStats and currentCfg.enemyStats[name]
        if ov then
            c.top, c.bottom, c.left, c.right = ov.top, ov.bottom, ov.left, ov.right
            if ov.level then c.level = ov.level end
        end
        handA[#handA + 1] = c
    end
    turn = "player"
    selected = nil
    aiTimer = 0
    result = nil
    -- Tutorial for 1-1: player goes first, then AI places a flippable card
    if isTutorialBattle() then
        tutorialStart()
    end
    printState()
end

local function score(owner)
    local s = 0
    for i = 1, 9 do
        if board[i] and board[i].owner == owner then s = s + 1 end
    end
    local hand = (owner == "player") and handP or handA
    return s + #hand
end

local function copyG(g)
    local n = { big = g.big, stage = g.stage, pLevels = {}, selectedCao = nil }
    for k, v in pairs(g.pLevels) do n.pLevels[k] = v end
    if g.selectedCao then
        n.selectedCao = {}
        for i, v in ipairs(g.selectedCao) do n.selectedCao[i] = v end
    end
    return n
end

local function advanceOnWin(G)
    local pack = currentPack(G)
    local nextIndex = (G.stage or 1) + 1
    if pack and pack.stages and nextIndex <= #pack.stages then
        G.stage = nextIndex
        saveGame(G)
        return nil
    end

    local clearedBig = G.big or 1
    local clearedTitle = (pack and pack.title) or ("第" .. tostring(clearedBig) .. "大关")
    levelUpCore(G)
    if Levels[G.big + 1] then
        G.big = G.big + 1
        G.stage = 1
        saveGame(G)
        return { clearedBig = clearedBig, clearedTitle = clearedTitle, nextBig = G.big, finished = false }
    end

    G.stage = pack and pack.stages and #pack.stages or 1
    saveGame(G)
    return { clearedBig = clearedBig, clearedTitle = clearedTitle, nextBig = nil, finished = true }
end

local function checkEnd()
    local filled = 0
    for i = 1, 9 do if board[i] then filled = filled + 1 end end
    if filled == 9 then
        local ps, as = score("player"), score("ai")
        if ps > as then
            result = "你赢了!  " .. ps .. " : " .. as
            nextG = copyG(G)
            bigClear = advanceOnWin(nextG)
        elseif ps < as then result = "你输了...  " .. ps .. " : " .. as
        else result = "平局  " .. ps .. " : " .. as end
        turn = "over"
    end
end

local function forceWin()
    if result then return end
    result = "你赢了!  9 : 0"
    nextG = copyG(G)
    bigClear = advanceOnWin(nextG)
    turn = "over"
end

local function placeCard(owner, handIdx, cellIdx)
    local hand = (owner == "player") and handP or handA
    local card = hand[handIdx]
    table.remove(hand, handIdx)
    board[cellIdx] = { card = card, owner = owner, flash = 0, flipTime = 0, flipFrom = nil }
    local col = (cellIdx - 1) % 3
    local row = math.floor((cellIdx - 1) / 3)
    local flippedAny = false
    for _, d in ipairs(DIRS) do
        local nc, nr = col + d.dx, row + d.dy
        if nc >= 0 and nc <= 2 and nr >= 0 and nr <= 2 then
            local ni = nr * 3 + nc + 1
            local occ = board[ni]
            if occ and occ.owner ~= owner then
                local mine = sideValue(card, d.side, cellIdx)
                local theirs = sideValue(occ.card, OPP[d.side], ni)
                if mine > theirs then
                    occ.flipFrom = occ.owner
                    occ.flipTime = 0.32
                    occ.owner = owner
                    occ.flash = 0.6
                    flippedAny = true
                end
            end
        end
    end
    selected = nil
    -- tutorial progression
    if tutorial and not tutorial.done then
        if tutorial.step == 1 and owner == "player" then
            -- Player placed first card. Now let AI place one adjacent card for flip demo.
            tutorial.step = 2
            tutorial.msg = "很好！你已经学会出牌了。现在轮到 AI 出一张牌。"
            tutorial.msg2 = "下一步我会提示你：把牌放到 AI 牌旁边，用更大的数字把它翻过来。"
            tutorial.hintHand = nil
            tutorial.hintCell = nil
            tutorial.targetCell = nil
        elseif tutorial.step == 2 and owner == "ai" then
            local sug = tutorialSuggestedMove()
            tutorial.step = 3
            tutorial.hintHand = sug and sug.hand or 1
            tutorial.hintCell = sug and sug.cell or nil
            tutorial.targetCell = sug and sug.target or nil
            tutorial.msg = "现在轮到你：把牌放到 AI 牌旁边。"
            tutorial.msg2 = "规则：接触的那一侧，你的数字比 AI 大，就会翻转它的牌面颜色。"
        elseif tutorial.step == 3 and owner == "player" then
            if flippedAny then
                tutorial.step = 4
                tutorial.flipped = true
                tutorial.msg = "翻转成功！你贴着 AI 牌的那一侧数字更大，所以它变成了你的颜色。"
                tutorial.msg2 = "教学完成：出牌后比较相邻数字，大的一方翻转对方。继续出牌吧！"
                if G then G.tutorial1Done = true; saveGame(G) end
                tutorial.done = true
            else
                tutorial.msg = "这一步没有翻转。把手牌放到 AI 牌旁边，并让接触的一侧数字更大。"
                tutorial.msg2 = "提示：看黄色高亮的格子和手牌。"
                local sug = tutorialSuggestedMove()
                if sug then tutorial.hintHand = sug.hand; tutorial.hintCell = sug.cell; tutorial.targetCell = sug.target end
            end
        end
    end
    checkEnd()
    return turn ~= "over"
end

local function tutorialAiMove()
    if not tutorial or tutorial.done then return false end
    if tutorial.step ~= 2 then return false end
    -- find player's first card
    local playerCell = nil
    for i = 1, 9 do
        if board[i] and board[i].owner == "player" then playerCell = i break end
    end
    if not playerCell then return false end
    local pc, pr = (playerCell - 1) % 3, math.floor((playerCell - 1) / 3)
    -- prefer placing adjacent to player's card so we can teach flipping next
    local candidates = {}
    for _, d in ipairs(DIRS) do
        local nc, nr = pc + d.dx, pr + d.dy
        if nc >= 0 and nc <= 2 and nr >= 0 and nr <= 2 then
            local ni = nr * 3 + nc + 1
            if not board[ni] then
                candidates[#candidates + 1] = {cell = ni, dir = d}
            end
        end
    end
    local pick = candidates[1]
    if not pick or #handA == 0 then return false end
    local aiCard = handA[1]
    -- make this AI card easy to flip from some side by player's remaining cards
    aiCard.top, aiCard.bottom, aiCard.left, aiCard.right = 2, 2, 2, 2
    placeCard("ai", 1, pick.cell)
    -- compute a suggestion for player to flip this AI card
    local sug = tutorialSuggestedMove()
    if sug then
        tutorial.hintHand = sug.hand
        tutorial.hintCell = sug.cell
        tutorial.targetCell = sug.target
    end
    return true
end

local function aiMove()
    if tutorial and not tutorial.done and tutorial.step == 2 then
        if tutorialAiMove() then return end
    end
    local best, bestScore
    for hi = 1, #handA do
        local card = handA[hi]
        for ci = 1, 9 do
            if not board[ci] then
                local flips = 0
                local col, row = (ci - 1) % 3, math.floor((ci - 1) / 3)
                for _, d in ipairs(DIRS) do
                    local nc, nr = col + d.dx, row + d.dy
                    if nc >= 0 and nc <= 2 and nr >= 0 and nr <= 2 then
                        local ni = nr * 3 + nc + 1
                        local occ = board[ni]
                        if occ and occ.owner == "player" then
                            if sideValue(card, d.side, ci) > sideValue(occ.card, OPP[d.side], ni) then flips = flips + 1 end
                        end
                    end
                end
                local defended = 0
                for _, d in ipairs(DIRS) do
                    local nc, nr = col + d.dx, row + d.dy
                    if nc < 0 or nc > 2 or nr < 0 or nr > 2 then
                        defended = defended + 1
                    else
                        local ni = nr * 3 + nc + 1
                        local occ = board[ni]
                        if occ and occ.owner == "ai" then defended = defended + 1
                        elseif occ and sideValue(occ.card, OPP[d.side], ni) >= sideValue(card, d.side, ci) then defended = defended + 1 end
                    end
                end
                local s = flips * 100 + defended * 8 + math.random(9)
                if not bestScore or s > bestScore then bestScore, best = s, {hi, ci} end
            end
        end
    end
    if best then placeCard("ai", best[1], best[2]) end
end

-- UI helpers
local function addButton(x, y, w, h, label, cb)
    buttons[#buttons + 1] = { x = x, y = y, w = w or 220, h = h or 50, label = label, cb = cb }
end

local function clearButtons() buttons = {} end

local function isEnglish()
    local en = (lang == "en")
    if scene == "intro" and love.keyboard.isDown("lctrl", "rctrl") then en = not en end
    return en
end

local function setLang(v)
    if v ~= "zh" and v ~= "en" then return end
    lang = v
    pcall(love.filesystem.write, "lang.txt", lang)
end

local function introLabel(label)
    if not isEnglish() then return label end
    if label == "继续游戏" then return "Continue" end
    if label == "从新开始" then return "New Game" end
    if label == "是否退出？" then return "Quit game?" end
    if label == "确认退出将关闭游戏。" then return "This will close the game." end
    if label == "确认退出" then return "Quit" end
    if label == "取消" then return "Cancel" end
    if label == "设定" then return "Settings" end
    if label == "进入全屏" then return "Enter Fullscreen" end
    if label == "退出全屏" then return "Exit Fullscreen" end
    if label == "关闭" then return "Close" end
    if label == "音量" then return "Volume" end
    if label == "语言" then return "Language" end
    local n, name = label:match("^(%d+)%.%s*(.+)$")
    if n and name then
        local en = ({
            ["灭袁术"] = "Defeat Yuan Shu",
            ["徐州失散"] = "Scattered in Xuzhou",
            ["千里走单骑"] = "Riding Alone for Thousands of Miles",
            ["三顾茅庐"] = "Three Visits to the Thatched Cottage",
            ["诸葛亮出山"] = "Zhuge Liang's Debut",
            ["赤壁"] = "Battle of Red Cliffs",
            ["荆南四郡"] = "Four Southern Commanderies",
            ["西川风云"] = "Turbulence in Xichuan",
            ["平定益州"] = "Pacifying Yizhou",
            ["襄樊之战"] = "Battle of Xiangfan",
            ["夷陵之战"] = "Battle of Yiling",
            ["北伐中原"] = "Northern Expedition",
            ["司马懿篡位"] = "Sima Yi's Usurpation",
        })[name]
        return n .. ". " .. (en or name)
    end
    return label
end

local function drawButton(b, selected)
    local label = introLabel(b.label)
    local mx, my = love.mouse.getPosition()
    local hover = mx >= b.x - b.w / 2 and mx <= b.x + b.w / 2 and my >= b.y - b.h / 2 and my <= b.y + b.h / 2
    local accent = selected or hover
    love.graphics.setColor(0.035, 0.035, 0.035, 0.96)
    love.graphics.rectangle("fill", b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 6, 6)
    love.graphics.setLineWidth(accent and 2 or 1)
    if accent then
        love.graphics.setColor(0.95, 0.82, 0.35, 1)
    else
        love.graphics.setColor(0.55, 0.58, 0.55, 0.9)
    end
    love.graphics.rectangle("line", b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 6, 6)
    love.graphics.setLineWidth(1)
    love.graphics.setFont(fontUI)
    love.graphics.setColor(1, 1, 1)
    love.graphics.printf(label, b.x - b.w / 2, b.y - 10, b.w, "center")
end

local function stripLevelLabel(s)
    s = tostring(s or "")
    local p, sep = s:find("：", 1, true)
    local skip
    if p then
        skip = #"："
    else
        p = s:find(":", 1, true)
        skip = 1
    end
    if not p then return s end
    local prefix = s:sub(1, p - 1)
    if not (prefix:match("^第%d+大关$") or prefix:match("^第%d+小关$")) then return s end
    local rest = s:sub(p + skip)
    return (rest:gsub("^%s+", ""))
end

local function updateWindowTitle()
    if scene == "game" and G then
        local stageNo = battleOrdinal(currentPack(G), G.stage or 1)
        love.window.setTitle(string.format("三国九州 - %d-%d 关卡", G.big or 1, stageNo))
    else
        love.window.setTitle("三国九州")
    end
end

local function getResultButtons()
    local win = result and result:match("^你赢了")
    if win then
        local nextLabel = (bigClear and not bigClear.finished) and "进入下一大关" or "进入下一关"
        if bigClear and bigClear.finished then nextLabel = "返回主菜单" end
        return {
            { x = W / 2 - 120, y = H / 2 + 80, w = 200, h = 46, label = nextLabel, action = "next" },
            { x = W / 2 + 120, y = H / 2 + 80, w = 200, h = 46, label = "重玩本关", action = "replay" },
        }
    end
    return {
        { x = W / 2 - 120, y = H / 2 + 60, w = 200, h = 46, label = "重新挑战", action = "retry" },
        { x = W / 2 + 120, y = H / 2 + 60, w = 200, h = 46, label = "退出", action = "exit" },
    }
end

local function exitConfirmButtons()
    return {
        { x = W / 2 - 120, y = H / 2 + 60, w = 200, h = 46, label = "确认退出", action = "confirm" },
        { x = W / 2 + 120, y = H / 2 + 60, w = 200, h = 46, label = "取消", action = "cancel" },
    }
end

local function saveFullscreenPref(on)
    pcall(love.filesystem.write, "fullscreen.txt", on and "1" or "0")
end

local function toggleFullscreen()
    local fs = love.window.getFullscreen()
    love.window.setMode(W, H, { fullscreen = not fs, vsync = 1, fullscreentype = "exclusive" })
    saveFullscreenPref(love.window.getFullscreen())
end

local function settingsButtonRect()
    return W - 78, 6, 36, 36
end

local function drawGearIcon(cx, cy, r)
    local teeth = 8
    local step = math.pi * 2 / teeth
    local pts = {}
    for i = 0, teeth - 1 do
        local a = i * step
        local inner = r * 0.72
        table.insert(pts, cx + math.cos(a - step * 0.42) * inner)
        table.insert(pts, cy + math.sin(a - step * 0.42) * inner)
        table.insert(pts, cx + math.cos(a - step * 0.20) * r)
        table.insert(pts, cy + math.sin(a - step * 0.20) * r)
        table.insert(pts, cx + math.cos(a + step * 0.20) * r)
        table.insert(pts, cy + math.sin(a + step * 0.20) * r)
        table.insert(pts, cx + math.cos(a + step * 0.42) * inner)
        table.insert(pts, cy + math.sin(a + step * 0.42) * inner)
    end
    love.graphics.setColor(1, 1, 1)
    love.graphics.polygon("fill", pts)
    love.graphics.setColor(0.10, 0.17, 0.38)
    love.graphics.circle("fill", cx, cy, r * 0.32)
end

local function drawSettingsButton()
    local x, y, w, h = settingsButtonRect()
    love.graphics.setColor(0.42, 0.42, 0.42)
    love.graphics.rectangle("fill", x, y, w, h, 6, 6)
    drawGearIcon(x + w / 2, y + h / 2, 10)
end

local function settingsPanelRect()
    return W / 2 - 210, H / 2 - 170, 420, 340
end

local function settingsPanelButtons()
    return {
        { x = W / 2 - 80, y = H / 2 - 70, w = 50, h = 40, label = "-", action = "volumeDown" },
        { x = W / 2 + 80, y = H / 2 - 70, w = 50, h = 40, label = "+", action = "volumeUp" },
        { x = W / 2 - 60, y = H / 2 + 10, w = 100, h = 40, label = "中文", action = "langZh", selected = (lang ~= "en") },
        { x = W / 2 + 60, y = H / 2 + 10, w = 100, h = 40, label = "English", action = "langEn", selected = (lang == "en") },
        { x = W / 2, y = H / 2 + 70, w = 220, h = 46, label = introLabel(love.window.getFullscreen() and "退出全屏" or "进入全屏"), action = "fullscreen" },
        { x = W / 2, y = H / 2 + 130, w = 220, h = 46, label = introLabel("关闭"), action = "close" },
    }
end

local function drawSettingsPanel()
    local px, py, pw, ph = settingsPanelRect()
    love.graphics.setColor(0, 0, 0, 0.65)
    love.graphics.rectangle("fill", 0, 0, W, H)
    love.graphics.setColor(0.10, 0.14, 0.12, 0.96)
    love.graphics.rectangle("fill", px, py, pw, ph, 8, 8)
    love.graphics.setColor(0.95, 0.82, 0.35)
    love.graphics.setLineWidth(2)
    love.graphics.rectangle("line", px, py, pw, ph, 8, 8)
    love.graphics.setFont(fontTitle)
    love.graphics.setColor(1, 0.92, 0.45)
    love.graphics.printf(introLabel("设定"), 0, py + 14, W, "center")
    love.graphics.setFont(fontUI)
    love.graphics.setColor(0.9, 0.92, 0.9)
    love.graphics.printf(introLabel("音量"), W / 2 - 40, H / 2 - 112, 80, "center")
    love.graphics.printf(tostring(math.floor(masterVolume * 100 + 0.5)) .. "%", W / 2 - 40, H / 2 - 82, 80, "center")
    love.graphics.printf(introLabel("语言"), W / 2 - 60, H / 2 - 28, 120, "center")
    for _, b in ipairs(settingsPanelButtons()) do drawButton(b, b.selected) end
end

local function roundRect(mode, x, y, w, h, r)
    love.graphics.rectangle(mode, x, y, w, h, math.min(r, w / 2, h / 2))
end

local function numText(v)
    if v >= 10 then return "A" end
    return tostring(v)
end

local function drawCardFace(card, x, y, w, h, animated)
    local ownerColor = {0.06, 0.06, 0.08}
    local edgeColor = card._owner == "ai" and {0.90, 0.40, 0.40} or {0.45, 0.60, 0.95}
    love.graphics.setColor(0.06, 0.06, 0.08)
    roundRect("fill", x, y, w, h, 8)
    love.graphics.setColor(ownerColor[1], ownerColor[2], ownerColor[3])
    roundRect("fill", x + 3, y + 3, w - 6, h - 6, 6)
    -- edge color shows owner/status
    love.graphics.setColor(edgeColor[1], edgeColor[2], edgeColor[3])
    love.graphics.setLineWidth(2)
    roundRect("line", x + 1, y + 1, w - 2, h - 2, 8)
    love.graphics.setColor(0.10, 0.10, 0.14)
    roundRect("fill", x + 8, y + h * 0.24, w - 16, h * 0.55, 4)
    local rw, rh = math.max(0, w - 16), math.max(0, h * 0.55)
    local portrait, quad = getCharImg(card.name)
    if portrait and rw >= 2 and rh >= 2 then
        local iw, ih = CHAR_ATLAS_CELL, CHAR_ATLAS_CELL
        local sc = math.max(rw / iw, rh / ih)
        local dw, dh = iw * sc, ih * sc
        local dx = x + 8 + (rw - dw) / 2
        local dy = y + h * 0.24 + (rh - dh) / 2
        love.graphics.setScissor(x + 8, y + math.floor(h * 0.24), math.max(1, math.floor(rw)), math.max(1, math.floor(rh)))
        love.graphics.setColor(1, 1, 1, 0.95)
        love.graphics.draw(portrait, quad, dx, dy, 0, sc, sc)
        love.graphics.setScissor()
    end
    love.graphics.setColor(1, 1, 1)
    local nf = fontName
    if fontName:getWidth(card.name) > w - 14 then nf = fontSmall end
    love.graphics.setFont(nf)
    love.graphics.print(card.name, x + 6, y + 5)
    love.graphics.setFont(fontNum)
    love.graphics.setColor(1, 0.95, 0.6)
    local fh = fontNum:getHeight()
    local tt, lt, rt, bt = numText(card.top), numText(card.left), numText(card.right), numText(card.bottom)
    love.graphics.print(tt, x + (w - fontNum:getWidth(tt)) / 2, y)
    love.graphics.print(lt, x, y + (h - fh) / 2)
    love.graphics.print(rt, x + w - fontNum:getWidth(rt), y + (h - fh) / 2)
    love.graphics.print(bt, x + (w - fontNum:getWidth(bt)) / 2, y + h - fh)
    love.graphics.setFont(fontName)
    love.graphics.setColor(0.8, 0.8, 0.9)
    love.graphics.print("Lv" .. card.level, x + 6, y + h - 22)
    if card.element and card.element ~= "None" then
        love.graphics.setColor(1, 1, 1)
        love.graphics.print(card.element:sub(1, 1), x + w - 18, y + 6)
    end
end

local function drawHand(hand, owner, y, selIdx)
    local n = #hand
    if n == 0 then return end
    local step = HAND_W + 6
    local x0 = W / 2 - (n * step - 6) / 2
    local sug = tutorial and not tutorial.done and tutorialSuggestedMove() or nil
    for i = 1, n do
        local x = x0 + (i - 1) * step
        hand[i]._owner = owner
        local mx, my = love.mouse.getPosition()
        local hovered = owner == "player" and scene == "game" and not result
            and mx >= x and mx <= x + HAND_W and my >= y and my <= y + HAND_H
        local target = hovered and 1.10 or 1
        local ownerScales = handHoverScale[owner] or handHoverScale.ai
        local scale = ownerScales[i] or 1
        scale = scale + (target - scale) * math.min(1, love.timer.getDelta() * 14)
        ownerScales[i] = scale
        local dw, dh = HAND_W * scale, HAND_H * scale
        local dx, dy = x - (dw - HAND_W) / 2, y - (dh - HAND_H)
        drawCardFace(hand[i], dx, dy, dw, dh, selIdx == i)
        -- tutorial hint on suggested hand card
        local hintHand = (sug and sug.hand) or (tutorial and tutorial.hintHand)
        if owner == "player" and tutorial and not tutorial.done and turn == "player" and hintHand == i and (tutorial.step == 1 or tutorial.step == 3) then
            local pulse = 0.45 + 0.35 * (0.5 + 0.5 * math.sin(animTime * 5))
            love.graphics.setColor(1, 0.95, 0.35, pulse)
            love.graphics.setLineWidth(4)
            roundRect("line", dx - 5, dy - 5, dw + 10, dh + 10, 10)
            love.graphics.setLineWidth(1)
            love.graphics.setFont(fontSmall)
            love.graphics.setColor(1, 0.95, 0.5)
            love.graphics.printf("点这张", dx - 10, dy - 22, dw + 20, "center")
        end
        if selIdx == i then
            love.graphics.setColor(1, 1, 0.3)
            roundRect("line", dx - 3, dy - 3, dw + 6, dh + 6, 9)
        end
    end
end

-- scene enter functions
local function pickMusic(cfg, key, listKey, fallback)
    local v = cfg and (cfg[key] or cfg[listKey])
    if type(v) == "table" then
        if #v > 0 then
            local p = v[math.random(#v)]
            if type(p) == "string" and p ~= "" then return p end
        end
    elseif type(v) == "string" and v ~= "" then
        return v
    end
    return fallback
end

local function musicSource(path)
    if bgmCache[path] then return bgmCache[path] end
    if not love.filesystem.getInfo(path) then return nil end
    local ok, src = pcall(love.audio.newSource, path, "stream")
    if not ok or not src then return nil end
    src:setLooping(true)
    src:setVolume(masterVolume)
    bgmCache[path] = src
    return src
end

local function playLevelMusic()
    if bgm then bgm:stop() end
    if storyBgm then storyBgm:stop() end
    local path = pickMusic(currentCfg, "bgm", "bgms", "bgm/battle_1.ogg")
    local src = musicSource(path)
    if not src and path ~= "bgm/battle_1.ogg" then
        src = musicSource("bgm/battle_1.ogg")
    end
    if src then
        if levelBgm and levelBgm ~= src then levelBgm:stop() end
        levelBgm = src
        levelBgm:stop()
        levelBgm:play()
    end
end

local function playStoryMusic()
    local path = pickMusic(storyMusicCfg, "bgm", "bgms", nil)
    if not path then
        path = pickMusic(currentCfg, "storyBgm", "storyBgms", "bgm/slow_6.ogg")
    end
    local src = musicSource(path)
    if not src and path ~= "bgm/slow_6.ogg" then
        src = musicSource("bgm/slow_6.ogg")
    end
    if storyBgm and storyBgm ~= src then storyBgm:stop() end
    storyBgm = src
    if storyBgm then storyBgm:stop(); storyBgm:play() end
end

local enterStage

local function advanceStage(G)
    local pack = currentPack(G)
    if pack and pack.stages and (G.stage or 1) < #pack.stages then
        G.stage = (G.stage or 1) + 1
        saveGame(G)
        return true
    end
    if Levels[G.big + 1] then
        levelUpCore(G)
        G.big = G.big + 1
        G.stage = 1
        saveGame(G)
        return true
    end
    return false
end

local function debugStartBig(big)
    if bgm then bgm:stop() end
    G = defaultG()
    G.big = big
    G.stage = 1
    local lvl = math.min(10, 3 + (big - 1))
    G.pLevels = { ['刘备'] = lvl, ['关羽'] = lvl, ['张飞'] = lvl, ['赵云'] = lvl, ['诸葛亮'] = lvl }
    saveGame(G)
    enterStage()
end

local function enterIntro()
    scene = "intro"
    introConfirmExit = false
    clearButtons()
    updateWindowTitle()
    if storyBgm then storyBgm:stop() end
    if levelBgm then levelBgm:stop() end
    if bgm then bgm:stop(); bgm:play() end
    local save = loadGame()
    local y = DEBUG and 270 or 320
    if save then
        addButton(W / 2, y, 220, 50, "继续游戏", function()
            if bgm then bgm:stop() end
            G = save
            enterStage()
        end)
        y = y + 70
    end
    addButton(W / 2, y, 220, 50, "从新开始", function()
        if bgm then bgm:stop() end
        G = defaultG()
        saveGame(G)
        enterStage()
    end)
    if DEBUG then
        local cols = 4
        local bw, bh = 200, 40
        local gapX, gapY = 30, 14
        local y0 = 430
        for big = 1, #Levels do
            local row = math.floor((big - 1) / cols)
            local col = (big - 1) % cols
            local rowCount = math.min(cols, #Levels - row * cols)
            local rowW = rowCount * bw + (rowCount - 1) * gapX
            local x = W / 2 - rowW / 2 + bw / 2 + col * (bw + gapX)
            local yb = y0 + row * (bh + gapY)
            local name = Levels[big].title:gsub("^第%d+大关：", "")
            addButton(x, yb, bw, bh, tostring(big) .. ". " .. name, function() debugStartBig(big) end)
        end
    end
end

local function storyViewRect()
    local panelW = math.min(900, W - 40)
    local vx = W / 2 - panelW / 2 + 40
    local vw = panelW - 80
    local vy = H / 2 - 135
    local vh = 250
    return vx, vy, vw, vh
end

local function recomputeStoryScroll()
    local _, _, vw, vh = storyViewRect()
    local _, lines = fontName:getWrap(storyText, vw)
    local th = #lines * fontName:getHeight()
    storyMaxScroll = math.max(0, th - vh)
    if storyScroll > storyMaxScroll then storyScroll = storyMaxScroll end
    if storyScroll < 0 then storyScroll = 0 end
end

local function scrollStory(dy)
    recomputeStoryScroll()
    storyScroll = math.max(0, math.min(storyMaxScroll, storyScroll + dy))
end

local function normalizeStoryLines(block, out)
    if block == nil then return out end
    local lines
    if type(block) == "string" then
        lines = { block }
    elseif type(block) == "table" then
        if block.lines then
            lines = block.lines
        elseif block.text then
            lines = { block }
        else
            lines = block
        end
    else
        return out
    end
    for _, line in ipairs(lines) do
        if type(line) == "string" then
            out[#out + 1] = { text = line }
        elseif type(line) == "table" then
            local text = line.text or line.line or ""
            if text ~= "" then
                out[#out + 1] = { speaker = line.speaker or line.name, text = text }
            end
        end
    end
    return out
end

local function blockMusic(block)
    if type(block) ~= "table" then return nil end
    if block.bgm or block.bgms then
        return { bgm = block.bgm, bgms = block.bgms }
    end
    return nil
end

local function storyLineText(line)
    if not line then return "" end
    if line.speaker and line.speaker ~= "" then
        return "【" .. line.speaker .. "】" .. line.text
    end
    return line.text or ""
end

local function setStoryText(text)
    storyText = text or ""
    storyScroll = 0
    recomputeStoryScroll()
end

local function isDialogStory(lines)
    local hasSpeaker = false
    for _, line in ipairs(lines or {}) do
        if line.speaker and line.speaker ~= "" then hasSpeaker = true end
    end
    -- Pilot: enable click-to-advance only for the Shuijing (Sima Hui) dialog scene.
    if not hasSpeaker then return false end
    for _, line in ipairs(lines or {}) do
        local s = line.speaker or ""
        local t = line.text or ""
        if s:find("水镜", 1, true) or t:find("水镜", 1, true)
            or s:find("司马徽", 1, true) or t:find("司马徽", 1, true) then
            return true
        end
    end
    return false
end

local function advanceDialogStory()
    if not storyDialogMode then return false end
    if storyLineIndex < #storyLinesList then
        storyLineIndex = storyLineIndex + 1
        setStoryText(storyLineText(storyLinesList[storyLineIndex]))
        return true
    end
    if storyBgm then storyBgm:stop() end
    if advanceStage(G) then
        enterStage()
    else
        enterIntro()
    end
    return true
end

function enterStory()
    scene = "story"
    clearButtons()
    selectedFemale = nil
    currentCfg = nil
    updateWindowTitle()
    local pack = currentPack(G)
    local stage = pack and pack.stages and pack.stages[G.stage]
    storyBg = nil
    local storyLines = {}
    if isStoryStage(stage) then
        normalizeStoryLines(stage, storyLines)
        storyMusicCfg = blockMusic(stage)
        storyBg = getStoryBg(stage.image or stage.background or stage.bg)
    else
        storyMusicCfg = nil
    end
    storyLinesList = storyLines
    storyLineIndex = 1
    -- Story stages are now map/background screens.  Keep the parsed data for
    -- compatibility, but do not stop on a dialogue or create a continue button.
    storyDialogMode = false

    if bgm then bgm:stop() end
    if levelBgm then levelBgm:stop() end
    playStoryMusic()

    local parts = {}
    for _, line in ipairs(storyLinesList) do
        parts[#parts + 1] = storyLineText(line)
    end
    setStoryText(table.concat(parts, "\n"))
end

function enterFemaleSelect()
    scene = "femaleSelect"
    clearButtons()
    selectedFemale = nil
    local opts = (currentCfg and currentCfg.female) or {}
    local step = 140
    local x0 = W / 2 - (#opts - 1) * step / 2
    for i, name in ipairs(opts) do
        local x = x0 + (i - 1) * step
        addButton(x, H / 2 - 80, 120, 80, name, function()
            selectedFemale = (selectedFemale == name) and nil or name
        end)
    end
    addButton(W / 2, H / 2 + 70, 180, 46, "不选女将", function()
        selectedFemale = nil
    end)
    addButton(W / 2, H / 2 + 140, 180, 46, "确认出战", function()
        playLevelMusic()
        newMatch()
        scene = "game"
        updateWindowTitle()
    end)
end

function enterSelection()
    scene = "selection"
    clearButtons()
    updateWindowTitle()
    selectedCao = {}
    local cao = {'典韦', '许褚', '夏侯惇', '夏侯渊', '李典', '乐进', '于禁', '曹洪', '曹仁'}
    local step = 70
    local x0 = W / 2 - (#cao - 1) * step / 2
    for i, name in ipairs(cao) do
        local x = x0 + (i - 1) * step
        local y = H / 2 - 60
        addButton(x, y, 60, 80, name, function()
            local idx = nil
            for j, n in ipairs(selectedCao) do if n == name then idx = j break end end
            if idx then
                table.remove(selectedCao, idx)
            else
                if #selectedCao < 2 then selectedCao[#selectedCao + 1] = name end
            end
        end)
    end
    addButton(W / 2, H / 2 + 180, 180, 46, "确认出战", function()
        if #selectedCao ~= 2 then return end
        if storyBgm then storyBgm:stop() end
        playLevelMusic()
        G.selectedCao = {}
        for i = 1, 2 do G.selectedCao[i] = selectedCao[i] end
        saveGame(G)
        newMatch()
        scene = "game"
        updateWindowTitle()
    end)
end

local function enterBattle()
    clearButtons()
    currentCfg = levelConfig(G, G.stage)
    if not currentCfg then
        enterIntro()
        return
    end
    if currentCfg.female and #currentCfg.female > 0 then
        enterFemaleSelect()
    else
        if storyBgm then storyBgm:stop() end
        playLevelMusic()
        newMatch()
        scene = "game"
        updateWindowTitle()
    end
end

enterStage = function()
    local pack = currentPack(G)
    local stage = pack and pack.stages and pack.stages[G.stage]
    if not stage then
        enterIntro()
    elseif isBattleStage(stage) then
        enterBattle()
    else
        enterStory()
    end
end

-- love callbacks
function love.load()
    math.randomseed(os.time())
    if io and io.stdout then
        pcall(function() io.stdout:setvbuf("no") end)
    end
    fontNum = love.graphics.newFont(16)
    fontName = loadCJK(14)
    fontUI = loadCJK(18)
    fontTitle = loadBoldCJK(48)
    fontSmall = loadCJK(10)
    local vok, vdata = pcall(love.filesystem.read, "volume.txt")
    if vok and vdata then
        local saved = tonumber(vdata)
        if saved then masterVolume = math.max(0, math.min(1, saved)) end
    end
    local fok, fdata = pcall(love.filesystem.read, "fullscreen.txt")
    if fok and fdata == "1" and not love.window.getFullscreen() then
        local okSet = pcall(love.window.setMode, W, H, { fullscreen = true, vsync = 1, fullscreentype = "exclusive" })
        if not okSet or not love.window.getFullscreen() then saveFullscreenPref(false) end
    end
    local lok, ldata = pcall(love.filesystem.read, "lang.txt")
    if lok and (ldata == "zh" or ldata == "en") then
        lang = ldata
    else
        lang = nil
        langChoosing = true
    end
    local ok, src = pcall(love.audio.newSource, "bgm/intro.ogg", "stream")
    if ok then
        bgm = src
        bgm:setLooping(true)
        bgm:setVolume(masterVolume)
        pcall(function() bgm:play() end)
    end
    if love.filesystem.getInfo("intro.png") then
        introBg = love.graphics.newImage("intro.png")
    end
    if love.filesystem.getInfo("char_atlas.png") then
        charAtlas = love.graphics.newImage("char_atlas.png")
    end
    for big, path in pairs(levelBgFiles) do
        if love.filesystem.getInfo(path) then
            levelBgs[big] = love.graphics.newImage(path)
        end
    end
    G = loadGame() or defaultG()
    enterIntro()
end

function love.update(dt)
    animTime = animTime + dt
    if scene ~= "game" then return end
    for i = 1, 9 do
        local c = board[i]
        if c and c.flash > 0 then c.flash = math.max(0, c.flash - dt) end
        if c and c.flipTime > 0 then c.flipTime = math.max(0, c.flipTime - dt) end
    end
    if turn == "ai" then
        aiTimer = aiTimer - dt
        if aiTimer <= 0 then
            aiMove()
            if turn == "ai" then turn = "player"; aiTimer = 0 end
            printState()
        end
    end
    -- update title? no-op
end

function drawScene()
    love.graphics.setColor(0.09, 0.20, 0.12)
    love.graphics.rectangle("fill", 0, 0, W, H)

    if scene == "intro" then
        if introBg then
            love.graphics.setColor(1, 1, 1)
            love.graphics.draw(introBg, 0, 0, 0, W / introBg:getWidth(), H / introBg:getHeight())
        end
        love.graphics.setFont(fontTitle)
        local titleText = isEnglish() and "Three Kingdoms: Nine States" or "三国九州"
        local titleX = (W - fontTitle:getWidth(titleText)) / 2
        love.graphics.setColor(0.08, 0.04, 0.02, 0.95)
        love.graphics.print(titleText, titleX + 2, 127)
        love.graphics.setColor(0.27, 0.13, 0.04, 1)
        for _, offset in ipairs({{-1,0},{1,0},{0,-1},{0,1},{-1,-1},{1,-1},{-1,1},{1,1}}) do
            love.graphics.print(titleText, titleX + offset[1], 120 + offset[2])
        end
        love.graphics.setColor(0.97, 0.84, 0.52, 1)
        love.graphics.print(titleText, titleX, 120)
        if DEBUG then
            love.graphics.setFont(fontName)
            love.graphics.setColor(0.7, 0.8, 0.7)
            love.graphics.printf(isEnglish() and "Debug mode: jump to any chapter" or "调试模式：可直接进入任一大关", 0, 395, W, "center")
        end
        for _, b in ipairs(buttons) do drawButton(b) end
        if langChoosing then
            local panelW = math.min(560, W - 40)
            love.graphics.setColor(0, 0, 0, 0.72)
            love.graphics.rectangle("fill", 0, 0, W, H)
            love.graphics.setColor(0.09, 0.13, 0.10, 0.96)
            love.graphics.rectangle("fill", W / 2 - panelW / 2, H / 2 - 140, panelW, 280, 8, 8)
            love.graphics.setColor(0.95, 0.82, 0.35)
            love.graphics.setLineWidth(2)
            love.graphics.rectangle("line", W / 2 - panelW / 2, H / 2 - 140, panelW, 280, 8, 8)
            love.graphics.setFont(fontTitle)
            love.graphics.setColor(1, 0.92, 0.45)
            love.graphics.printf("选择语言 / Language", 0, H / 2 - 100, W, "center")
            love.graphics.setFont(fontUI)
            love.graphics.setColor(0.9, 0.9, 0.9)
            love.graphics.printf("请选择游戏语言，可在设定中随时更改。", 0, H / 2 - 45, W, "center")
            love.graphics.printf("Choose your language. You can change it later in Settings.", 0, H / 2 - 15, W, "center")
            for _, b in ipairs({
                {x=W/2-120,y=H/2+75,w=180,h=50,label="中文"},
                {x=W/2+120,y=H/2+75,w=180,h=50,label="English"},
            }) do drawButton(b, (b.label=="中文" and lang=="zh") or (b.label=="English" and lang=="en")) end
        elseif introConfirmExit then
            local panelW = math.min(520, W - 40)
            love.graphics.setColor(0, 0, 0, 0.65)
            love.graphics.rectangle("fill", 0, 0, W, H)
            love.graphics.setColor(0.09, 0.13, 0.10, 0.96)
            love.graphics.rectangle("fill", W / 2 - panelW / 2, H / 2 - 125, panelW, 250, 8, 8)
            love.graphics.setColor(0.95, 0.82, 0.35)
            love.graphics.setLineWidth(2)
            love.graphics.rectangle("line", W / 2 - panelW / 2, H / 2 - 125, panelW, 250, 8, 8)
            love.graphics.setFont(fontTitle)
            love.graphics.setColor(1, 0.92, 0.45)
            love.graphics.printf(introLabel("是否退出？"), 0, H / 2 - 90, W, "center")
            love.graphics.setFont(fontUI)
            love.graphics.setColor(0.9, 0.9, 0.9)
            love.graphics.printf(introLabel("确认退出将关闭游戏。"), 0, H / 2 - 35, W, "center")
            for _, b in ipairs(exitConfirmButtons()) do drawButton(b) end
        end
        return
    end

    if scene == "story" then
        if storyBg then
            local scale = math.max(W / storyBg:getWidth(), H / storyBg:getHeight())
            local drawW = storyBg:getWidth() * scale
            local drawH = storyBg:getHeight() * scale
            love.graphics.setColor(1, 1, 1, 1)
            love.graphics.draw(storyBg, (W - drawW) / 2, (H - drawH) / 2, 0, scale, scale)
            love.graphics.setColor(0, 0, 0, 0.42)
            love.graphics.rectangle("fill", 0, 0, W, H)
        else
            -- Keep story stages without artwork on screen until the player clicks.
            love.graphics.setColor(0.09, 0.12, 0.10, 1)
            love.graphics.rectangle("fill", 0, 0, W, H)
        end
        local panelW = math.min(900, W - 40)
        love.graphics.setColor(0, 0, 0, 0.6)
        love.graphics.rectangle("fill", W / 2 - panelW / 2, H / 2 - 200, panelW, 400, 6, 6)
        recomputeStoryScroll()
        local vx, vy, vw, vh = storyViewRect()
        love.graphics.setScissor(vx, vy, vw, vh)
        love.graphics.setFont(fontName)
        love.graphics.setColor(1, 1, 1)
        love.graphics.printf(storyText, vx, vy - storyScroll, vw, "left")
        love.graphics.setScissor()
        if storyMaxScroll > 0 then
            local barX = vx + vw + 12
            local barY = vy
            local barH = vh
            local thumbH = math.max(30, barH * (vh / (vh + storyMaxScroll)))
            local thumbY = barY + (barH - thumbH) * (storyScroll / math.max(1, storyMaxScroll))
            love.graphics.setColor(0.20, 0.28, 0.36)
            love.graphics.rectangle("fill", barX, barY, 4, barH, 2, 2)
            love.graphics.setColor(0.75, 0.85, 1.0)
            love.graphics.rectangle("fill", barX, thumbY, 4, thumbH, 2, 2)
        end
        return
    end

    if scene == "selection" then
        local panelW = math.min(920, W - 40)
        love.graphics.setColor(0, 0, 0, 0.65)
        love.graphics.rectangle("fill", W / 2 - panelW / 2, H / 2 - 260, panelW, 520, 6, 6)
        love.graphics.setFont(fontUI)
        love.graphics.setColor(0.6, 0.8, 1)
        love.graphics.printf("选择两位曹方将领", 0, H / 2 - 240, W, "center")
        for _, b in ipairs(buttons) do
            local isSel = false
            for _, n in ipairs(selectedCao) do if n == b.label then isSel = true break end end
            drawButton(b, isSel)
        end
        love.graphics.setFont(fontUI)
        love.graphics.setColor(1, 1, 1)
        love.graphics.printf("已选 " .. #selectedCao .. " / 2", 0, H / 2 + 100, W, "center")
        return
    end

    if scene == "femaleSelect" then
        local panelW = math.min(760, W - 40)
        love.graphics.setColor(0, 0, 0, 0.65)
        love.graphics.rectangle("fill", W / 2 - panelW / 2, H / 2 - 220, panelW, 480, 6, 6)
        love.graphics.setFont(fontUI)
        love.graphics.setColor(0.6, 0.8, 1)
        love.graphics.printf("选择女将出战（可选）", 0, H / 2 - 200, W, "center")
        love.graphics.setFont(fontName)
        love.graphics.setColor(1, 1, 1)
        love.graphics.printf("女将将替换我方最后一位武将；不选则保持原阵容。", 0, H / 2 - 160, W, "center")
        for _, b in ipairs(buttons) do
            drawButton(b, b.label == selectedFemale)
        end
        love.graphics.setFont(fontUI)
        love.graphics.setColor(1, 1, 1)
        love.graphics.printf(selectedFemale and ("已选：" .. selectedFemale) or "未选择女将", 0, H / 2 + 15, W, "center")
        return
    end

    -- game scene
    local levelBg = G and levelBgs[G.big]
    if levelBg then
        love.graphics.setColor(1, 1, 1)
        love.graphics.draw(levelBg, 0, 0, 0, W / levelBg:getWidth(), H / levelBg:getHeight())
    end
    -- scores (shown in debug mode only)
    if DEBUG then
        love.graphics.setFont(fontUI)
        love.graphics.setColor(0.95, 0.45, 0.45)
        love.graphics.print("AI  " .. score("ai"), 40, 160)
        love.graphics.setColor(0.45, 0.60, 0.95)
        love.graphics.print("你  " .. score("player"), 880, 610)
    end

    -- turn hint
    love.graphics.setFont(fontName)
    love.graphics.setColor(1, 1, 1)
    if turn == "player" then
        if tutorial and not tutorial.done then
            love.graphics.print("教学：按提示出牌", 20, 8)
        else
            love.graphics.print("轮到你了：先点手牌，再点棋盘", 20, 8)
        end
    elseif turn == "ai" then
        love.graphics.print("AI 思考中...", 20, 8)
    end
    if currentCfg then
        local title = string.format("%s - %s", stripLevelLabel(currentCfg.title or ("第" .. tostring(G.big or 1) .. "大关")), stripLevelLabel(currentCfg.sub or ""))
        love.graphics.setFont(fontName)
        love.graphics.setColor(0.35, 0.35, 0.35, 0.95)
        for _, o in ipairs({{-1,0},{1,0},{0,-1},{0,1}}) do
            love.graphics.print(title, 20 + o[1], 34 + o[2])
        end
        love.graphics.setColor(0.6, 0.8, 1)
        love.graphics.print(title, 20, 34)
    end

    -- board
    for i = 1, 9 do
        local x, y, w, h = cellRect(i)
        love.graphics.setColor(0.05, 0.10, 0.07)
        roundRect("fill", x, y, w, h, 6)
        if not board[i] then
            love.graphics.setFont(fontUI)
            love.graphics.setColor(0.45, 0.60, 0.45, 0.85)
            love.graphics.printf(CELL_NAMES[i], x, y + h / 2 - fontUI:getHeight() / 2, w, "center")
        end
        if turn == "player" and selected and not board[i] then
            local mx, my = love.mouse.getPosition()
            if mx >= x and mx <= x + w and my >= y and my <= y + h then
                love.graphics.setColor(1, 1, 0.4, 0.25)
                roundRect("fill", x, y, w, h, 6)
            end
        end
        -- tutorial: highlight suggested target cell
        if tutorial and not tutorial.done and turn == "player" and not board[i] then
            local sug = tutorialSuggestedMove()
            local hintCell = (sug and sug.cell) or tutorial.hintCell
            if hintCell == i and (tutorial.step == 1 or tutorial.step == 3) then
                local pulse = 0.25 + 0.20 * (0.5 + 0.5 * math.sin(animTime * 5))
                love.graphics.setColor(1, 0.95, 0.35, pulse)
                roundRect("fill", x + 3, y + 3, w - 6, h - 6, 6)
                love.graphics.setColor(1, 0.95, 0.35, 0.95)
                love.graphics.setLineWidth(3)
                roundRect("line", x + 2, y + 2, w - 4, h - 4, 6)
                love.graphics.setLineWidth(1)
            end
        end
        local c = board[i]
        if c then
            if c.flash > 0 then
                local t = c.flash / 0.6
                love.graphics.setColor(1, 1, 1, t * 0.8)
                roundRect("fill", x, y, w, h, 8)
            end
            c.card._owner = c.owner
            local flipProgress = c.flipTime and (1 - c.flipTime / 0.32) or 1
            if flipProgress < 1 then
                local drawW = math.max(2, w * math.abs(math.cos(flipProgress * math.pi)))
                local drawX = x + (w - drawW) / 2
                if flipProgress < 0.5 then c.card._owner = c.flipFrom end
                drawCardFace(c.card, drawX, y, drawW, h)
                c.card._owner = c.owner
            else
                drawCardFace(c.card, x, y, w, h)
            end
        end
    end
    if selected then
        for i = 1, 9 do
            if not board[i] then
                local x, y, w, h = cellRect(i)
                love.graphics.setColor(1, 1, 0.4, 0.12)
                roundRect("line", x + 2, y + 2, w - 4, h - 4, 6)
            end
        end
    end

    -- hands
    drawHand(handA, "ai", HAND_TOP_Y)
    drawHand(handP, "player", HAND_BOTTOM_Y, selected)

    -- tutorial overlay (1-1 only)
    if tutorial and not result then
        local panelW = math.min(860, W - 40)
        local panelH = (tutorial.step == 4) and 118 or 132
        local px, py = W / 2 - panelW / 2, 18
        love.graphics.setColor(0, 0, 0, 0.72)
        roundRect("fill", px, py, panelW, panelH, 10)
        love.graphics.setColor(0.95, 0.82, 0.35)
        love.graphics.setLineWidth(2)
        roundRect("line", px, py, panelW, panelH, 10)
        love.graphics.setLineWidth(1)
        love.graphics.setFont(fontUI)
        love.graphics.setColor(1, 0.95, 0.6)
        love.graphics.print("新手教学", px + 16, py + 10)
        love.graphics.setFont(fontName)
        love.graphics.setColor(1, 1, 1)
        local msg = tutorial.msg or "先点下方发光的手牌，再点棋盘上发光的格子出牌。"
        love.graphics.printf(msg, px + 16, py + 40, panelW - 32, "left")
        if tutorial.msg2 then
            love.graphics.setColor(0.85, 0.92, 1.0)
            love.graphics.printf(tutorial.msg2, px + 16, py + 64, panelW - 32, "left")
        end
        if tutorial.step == 1 then
            love.graphics.setColor(0.9, 0.9, 0.6)
            love.graphics.printf("第1步：先出牌。点击下方手牌，再点击中间发光格子。", px + 16, py + panelH - 28, panelW - 32, "left")
        elseif tutorial.step == 2 then
            love.graphics.setColor(0.9, 0.9, 0.6)
            love.graphics.printf("第2步：等待 AI 出牌……", px + 16, py + panelH - 28, panelW - 32, "left")
        elseif tutorial.step == 3 then
            love.graphics.setColor(0.9, 0.9, 0.6)
            love.graphics.printf("第3步：按黄色提示出牌。接触侧数字更大 = 翻转敌方牌颜色。", px + 16, py + panelH - 28, panelW - 32, "left")
        end
    end

    -- footer
    love.graphics.setFont(fontName)
    love.graphics.setColor(0.7, 0.75, 0.7)
    love.graphics.print("基本规则：相邻数字大者翻牌 | R = 重新开始 | ESC = 退出确认", 20, H - 22)
    if not result and DEBUG then
        drawButton({ x = W - 60, y = 60, w = 90, h = 30, label = "立即胜利" })
    end

    -- result overlay
    if result then
        love.graphics.setColor(0, 0, 0, 0.65)
        love.graphics.rectangle("fill", 0, 0, W, H)
        local win = result:match("^你赢了")
        local lose = result:match("^你输了")

        if win and bigClear then
            local clearedBig = bigClear.clearedBig or (G.big or 1)
            local clearedTitle = bigClear.clearedTitle or ("第" .. tostring(clearedBig) .. "大关")
            local nextTitle = ""
            if bigClear.finished then
                nextTitle = "全剧情已通关"
            else
                local np = Levels[bigClear.nextBig or ((G.big or 1) + 1)]
                nextTitle = "下一站：" .. ((np and np.title) or ("第" .. tostring(bigClear.nextBig or ((G.big or 1) + 1)) .. "大关"))
            end

            love.graphics.setColor(0.08, 0.12, 0.10, 0.95)
            roundRect("fill", W / 2 - 300, H / 2 - 170, 600, 320, 12)
            love.graphics.setColor(0.95, 0.82, 0.35)
            love.graphics.setLineWidth(3)
            roundRect("line", W / 2 - 300, H / 2 - 170, 600, 320, 12)

            love.graphics.setFont(fontTitle)
            love.graphics.setColor(1, 0.92, 0.45)
            love.graphics.printf("大关完成！", 0, H / 2 - 130, W, "center")

            love.graphics.setFont(fontUI)
            love.graphics.setColor(0.9, 1.0, 0.9)
            love.graphics.printf("已通关：第" .. tostring(clearedBig) .. "大关  " .. clearedTitle, 0, H / 2 - 70, W, "center")

            love.graphics.setColor(0.75, 0.9, 1.0)
            love.graphics.printf(nextTitle, 0, H / 2 - 30, W, "center")

            love.graphics.setColor(1, 1, 1)
            love.graphics.printf("本场战果：" .. result, 0, H / 2 + 10, W, "center")

            if not bigClear.finished then
                love.graphics.setColor(0.8, 0.85, 0.8)
                love.graphics.printf("主将等级已提升，准备迎接下一大关", 0, H / 2 + 40, W, "center")
            end
        else
            love.graphics.setFont(fontUI)
            love.graphics.setColor(1, 1, 0.4)
            love.graphics.printf(result, 0, H / 2 - 60, W, "center")
            love.graphics.setColor(1, 1, 1)
            if win then
                love.graphics.printf("胜利！进入下一关或重玩", 0, H / 2 - 20, W, "center")
            elseif lose then
                love.graphics.printf("战败！重新挑战或退出", 0, H / 2 - 20, W, "center")
            else
                love.graphics.printf("平局！重新挑战或退出", 0, H / 2 - 20, W, "center")
            end
        end
        for _, b in ipairs(getResultButtons()) do drawButton(b) end
    end

    -- exit confirmation (drawn on top of everything in game scene)
    if scene == "game" and confirmExit then
        love.graphics.setColor(0, 0, 0, 0.7)
        love.graphics.rectangle("fill", 0, 0, W, H)
        love.graphics.setColor(0.10, 0.14, 0.12, 0.96)
        roundRect("fill", W / 2 - 260, H / 2 - 120, 520, 250, 10)
        love.graphics.setColor(0.95, 0.82, 0.35)
        love.graphics.setLineWidth(2)
        roundRect("line", W / 2 - 260, H / 2 - 120, 520, 250, 10)

        love.graphics.setFont(fontTitle)
        love.graphics.setColor(1, 0.92, 0.45)
        love.graphics.printf("是否退出？", 0, H / 2 - 90, W, "center")

        love.graphics.setFont(fontUI)
        love.graphics.setColor(0.9, 0.9, 0.9)
        love.graphics.printf("确认退出将返回主菜单，当前对局进度不会保存。", 0, H / 2 - 35, W, "center")

        for _, b in ipairs(exitConfirmButtons()) do drawButton(b) end
    end
end

function love.draw()
    drawScene()
    if not introConfirmExit and not (scene == "intro" and langChoosing) then drawSettingsButton() end
    if settingsOpen then drawSettingsPanel() end
end

function love.wheelmoved(x, y)
    if settingsOpen then return end
    if scene == "story" then
        scrollStory(-y * 48)
    end
end

function love.mousepressed(mx, my, button)
    if button ~= 1 then return end
    -- first-run language chooser
    if scene == "intro" and langChoosing then
        local panelW = math.min(560, W - 40)
        local bx, by, bw, bh = W / 2 - panelW / 2, H / 2 - 140, panelW, 280
        if mx >= bx and mx <= bx + bw and my >= by and my <= by + bh then
            if my >= H / 2 + 50 and my <= H / 2 + 100 then
                if mx >= W / 2 - 210 and mx <= W / 2 - 30 then
                    setLang("zh"); langChoosing = false
                elseif mx >= W / 2 + 30 and mx <= W / 2 + 210 then
                    setLang("en"); langChoosing = false
                end
            end
            return
        end
        return
    end
    -- settings panel takes priority over the current scene
    if settingsOpen then
        for _, b in ipairs(settingsPanelButtons()) do
            if mx >= b.x - b.w / 2 and mx <= b.x + b.w / 2 and my >= b.y - b.h / 2 and my <= b.y + b.h / 2 then
                local keepOpen = (b.action == "volumeDown" or b.action == "volumeUp" or b.action == "langZh" or b.action == "langEn")
                if not keepOpen then settingsOpen = false end
                if b.action == "volumeDown" then setMasterVolume(masterVolume - 0.1) end
                if b.action == "volumeUp" then setMasterVolume(masterVolume + 0.1) end
                if b.action == "langZh" then setLang("zh") end
                if b.action == "langEn" then setLang("en") end
                if b.action == "fullscreen" then toggleFullscreen() end
                return
            end
        end
        local px, py, pw, ph = settingsPanelRect()
        if mx < px or mx > px + pw or my < py or my > py + ph then settingsOpen = false end
        return
    end
    -- intro exit confirmation: clicks only go to the confirm/cancel buttons
    if scene == "intro" and introConfirmExit then
        for _, b in ipairs(exitConfirmButtons()) do
            if mx >= b.x - b.w / 2 and mx <= b.x + b.w / 2 and my >= b.y - b.h / 2 and my <= b.y + b.h / 2 then
                introConfirmExit = false
                if b.action == "confirm" then
                    if bgm then bgm:stop() end
                    if levelBgm then levelBgm:stop() end
                    if storyBgm then storyBgm:stop() end
                    love.event.quit()
                end
                return
            end
        end
        return
    end
    -- settings button (top-right gear)
    local sx, sy, sw, sh = settingsButtonRect()
    if mx >= sx and mx <= sx + sw and my >= sy and my <= sy + sh then
        settingsOpen = true
        return
    end
    -- exit confirmation: clicks only go to the confirm/cancel buttons
    if scene == "game" and confirmExit then
        for _, b in ipairs(exitConfirmButtons()) do
            if mx >= b.x - b.w / 2 and mx <= b.x + b.w / 2 and my >= b.y - b.h / 2 and my <= b.y + b.h / 2 then
                confirmExit = false
                if b.action == "confirm" then
                    if bgm then bgm:stop() end
                    if levelBgm then levelBgm:stop() end
                    nextG = nil
                    bigClear = nil
                    result = nil
                    enterIntro()
                end
                return
            end
        end
        return
    end
    -- Story stages are background screens: any click advances to the next stage.
    if scene == "story" then
        if storyBgm then storyBgm:stop() end
        if advanceStage(G) then
            enterStage()
        else
            enterIntro()
        end
        return
    end
    -- debug instant win (below settings button)
    if DEBUG and scene == "game" and not result and mx >= W - 105 and mx <= W - 15 and my >= 45 and my <= 75 then
        forceWin()
        return
    end
    -- buttons
    for _, b in ipairs(buttons) do
        if mx >= b.x - b.w / 2 and mx <= b.x + b.w / 2 and my >= b.y - b.h / 2 and my <= b.y + b.h / 2 then
            if b.cb then b.cb() end
            return
        end
    end
    if scene ~= "game" then return end
    if result then
        for _, b in ipairs(getResultButtons()) do
            if mx >= b.x - b.w / 2 and mx <= b.x + b.w / 2 and my >= b.y - b.h / 2 and my <= b.y + b.h / 2 then
                if b.action == "next" then
                    if nextG then G = nextG end
                    local wasBigClear = bigClear
                    nextG = nil
                    bigClear = nil
                    result = nil
                    if wasBigClear and wasBigClear.finished then
                        enterIntro()
                    else
                        enterStage()
                    end
                elseif b.action == "replay" or b.action == "retry" then
                    nextG = nil
                    bigClear = nil
                    result = nil
                    newMatch()
                elseif b.action == "exit" then
                    nextG = nil
                    bigClear = nil
                    result = nil
                    enterIntro()
                end
                return
            end
        end
        return
    end
    if turn ~= "player" then return end
    local n = #handP
    if n > 0 then
        local step = HAND_W + 6
        local x0 = W / 2 - (n * step - 6) / 2
        local hy = HAND_BOTTOM_Y
        if my >= hy and my <= hy + HAND_H then
            for i = 1, n do
                local x = x0 + (i - 1) * step
                if mx >= x and mx <= x + HAND_W then
                    selected = (selected == i) and nil or i
                    return
                end
            end
        end
    end
    if selected then
        local ci = cellAt(mx, my)
        if ci and not board[ci] then
            if placeCard("player", selected, ci) then
                turn = "ai"
                aiTimer = 0.8
            end
        end
    end
end

function love.keypressed(key)
    if scene == "intro" and langChoosing then return end
    if settingsOpen then
        if key == "escape" then settingsOpen = false
        elseif key == "left" or key == "down" then setMasterVolume(masterVolume - 0.1)
        elseif key == "right" or key == "up" then setMasterVolume(masterVolume + 0.1) end
        return
    end
    if key == "escape" then
        if scene == "intro" then
            introConfirmExit = not introConfirmExit
            return
        end
        if scene == "game" then
            -- ESC toggles the exit confirmation; cancel simply resumes the game
            confirmExit = not confirmExit
            return
        end
        if bgm then bgm:stop() end
        enterIntro()
        return
    end
    if scene == "intro" and introConfirmExit then return end
    if scene == "game" and confirmExit then return end
    if scene == "story" then
        local _, _, _, vh = storyViewRect()
        if key == "space" or key == "return" or key == "kpenter" then
            if storyDialogMode then
                advanceDialogStory()
            else
                if storyBgm then storyBgm:stop() end
                if advanceStage(G) then
                    enterStage()
                else
                    enterIntro()
                end
            end
        elseif key == "up" then
            scrollStory(-48)
        elseif key == "down" then
            scrollStory(48)
        elseif key == "pageup" then
            scrollStory(-vh * 0.9)
        elseif key == "pagedown" then
            scrollStory(vh * 0.9)
        elseif key == "home" then
            storyScroll = 0
            recomputeStoryScroll()
        elseif key == "end" then
            recomputeStoryScroll()
            storyScroll = storyMaxScroll
        end
    elseif key == "r" and scene == "game" then
        newMatch()
    elseif key == "p" and scene == "game" then
        printState()
    elseif key == "n" and scene == "game" then
        advanceStage(G)
        enterStage()
    end
end
