local Cards = {}
Cards.list = {}

local function parseLine(line)
    local fields = {}
    local i, n = 1, #line
    while i <= n do
        local c = line:sub(i, i)
        if c == '"' then
            local buf = {}
            i = i + 1
            while i <= n do
                local cc = line:sub(i, i)
                if cc == '"' then
                    if line:sub(i + 1, i + 1) == '"' then
                        buf[#buf + 1] = '"'
                        i = i + 2
                    else
                        i = i + 1
                        break
                    end
                else
                    buf[#buf + 1] = cc
                    i = i + 1
                end
            end
            fields[#fields + 1] = table.concat(buf)
            if line:sub(i, i) == ',' then i = i + 1 end
        else
            local comma = line:find(',', i, true)
            if comma then
                fields[#fields + 1] = line:sub(i, comma - 1)
                i = comma + 1
            else
                fields[#fields + 1] = line:sub(i)
                i = n + 1
            end
        end
    end
    return fields
end

local function toNum(v)
    if v == 'A' then return 10 end
    return tonumber(v) or 0
end

function Cards.load(path)
    local content = love.filesystem.read(path)
    local first = true
    for line in content:gmatch('[^\r\n]+') do
        if first then
            first = false
        else
            local f = parseLine(line)
            if #f >= 8 and f[2] ~= '' then
                Cards.list[#Cards.list + 1] = {
                    level = tonumber(f[1]) or 1,
                    name_en = f[2],
                    name_cn = f[3],
                    top = toNum(f[4]),
                    left = toNum(f[5]),
                    right = toNum(f[6]),
                    bottom = toNum(f[7]),
                    element = f[8],
                }
            end
        end
    end
    return Cards.list
end

return Cards
