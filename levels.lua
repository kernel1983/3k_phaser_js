local json = require("json")

local Levels = {}
local CardStats = {}

local cardStatsPath = "levels/card_stats.json"
if love.filesystem.getInfo(cardStatsPath) then
    local content = love.filesystem.read(cardStatsPath)
    local ok, data = pcall(json.decode, content)
    if not ok or type(data) ~= "table" then
        error("failed to load " .. cardStatsPath .. ": " .. tostring(data))
    end
    CardStats = data
end

for i = 1, 13 do
    local path = string.format("levels/level%d.json", i)
    if love.filesystem.getInfo(path) then
        local content = love.filesystem.read(path)
        local ok, data = pcall(json.decode, content)
        if not ok or type(data) ~= "table" then
            error("failed to load " .. path .. ": " .. tostring(data))
        end
        data.cardStats = CardStats
        Levels[data.big or i] = data
    end
end

return Levels
