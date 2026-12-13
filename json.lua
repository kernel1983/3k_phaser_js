local json = {}

local escapes = {
    ['"'] = '"', ["\\"] = "\\", ["/"] = "/",
    b = "\b", f = "\f", n = "\n", r = "\r", t = "\t",
}

local function utf8_encode(code)
    if code < 0x80 then
        return string.char(code)
    elseif code < 0x800 then
        return string.char(0xC0 + math.floor(code / 0x40), 0x80 + code % 0x40)
    elseif code < 0x10000 then
        return string.char(
            0xE0 + math.floor(code / 0x1000),
            0x80 + math.floor(code / 0x40) % 0x40,
            0x80 + code % 0x40)
    end
    return string.char(
        0xF0 + math.floor(code / 0x40000),
        0x80 + math.floor(code / 0x1000) % 0x40,
        0x80 + math.floor(code / 0x40) % 0x40,
        0x80 + code % 0x40)
end

local function skip_ws(s, pos)
    local ws = s:sub(pos):match("^[ \t\r\n]*")
    return pos + #ws
end

local parse_value

local function parse_string(s, pos)
    pos = pos + 1
    local buf = {}
    while pos <= #s do
        local c = s:sub(pos, pos)
        if c == '"' then
            return table.concat(buf), pos + 1
        elseif c == "\\" then
            local e = s:sub(pos + 1, pos + 1)
            if e == "u" then
                local hex = s:sub(pos + 2, pos + 5)
                local code = tonumber(hex, 16)
                if not code then error("invalid unicode escape") end
                pos = pos + 6
                if code >= 0xD800 and code <= 0xDBFF and s:sub(pos, pos + 1) == "\\u" then
                    local low = tonumber(s:sub(pos + 2, pos + 5), 16)
                    if low and low >= 0xDC00 and low <= 0xDFFF then
                        code = 0x10000 + (code - 0xD800) * 0x400 + (low - 0xDC00)
                        pos = pos + 6
                    end
                end
                buf[#buf + 1] = utf8_encode(code)
            else
                local rep = escapes[e]
                if not rep then error("invalid escape character") end
                buf[#buf + 1] = rep
                pos = pos + 2
            end
        elseif c:byte() < 32 then
            error("control character in string")
        else
            buf[#buf + 1] = c
            pos = pos + 1
        end
    end
    error("unterminated string")
end

local function parse_number(s, pos)
    local rest = s:sub(pos)
    local num = rest:match("^-?%d+%.?%d*")
    if not num then error("invalid number at byte " .. pos) end
    local exp = rest:sub(#num + 1):match("^[eE][+-]?%d+")
    if exp then num = num .. exp end
    return tonumber(num), pos + #num
end

local function parse_array(s, pos)
    local arr = {}
    pos = skip_ws(s, pos + 1)
    if s:sub(pos, pos) == "]" then return arr, pos + 1 end
    while true do
        local v
        v, pos = parse_value(s, pos)
        arr[#arr + 1] = v
        pos = skip_ws(s, pos)
        local c = s:sub(pos, pos)
        if c == "," then
            pos = skip_ws(s, pos + 1)
        elseif c == "]" then
            return arr, pos + 1
        else
            error("expected ',' or ']' at byte " .. pos)
        end
    end
end

local function parse_object(s, pos)
    local obj = {}
    pos = skip_ws(s, pos + 1)
    if s:sub(pos, pos) == "}" then return obj, pos + 1 end
    while true do
        if s:sub(pos, pos) ~= '"' then error("expected object key at byte " .. pos) end
        local key
        key, pos = parse_string(s, pos)
        pos = skip_ws(s, pos)
        if s:sub(pos, pos) ~= ":" then error("expected ':' at byte " .. pos) end
        pos = skip_ws(s, pos + 1)
        obj[key], pos = parse_value(s, pos)
        pos = skip_ws(s, pos)
        local c = s:sub(pos, pos)
        if c == "," then
            pos = skip_ws(s, pos + 1)
        elseif c == "}" then
            return obj, pos + 1
        else
            error("expected ',' or '}' at byte " .. pos)
        end
    end
end

parse_value = function(s, pos)
    pos = skip_ws(s, pos)
    local c = s:sub(pos, pos)
    if c == "{" then
        return parse_object(s, pos)
    elseif c == "[" then
        return parse_array(s, pos)
    elseif c == '"' then
        return parse_string(s, pos)
    elseif c == "-" or c:match("%d") then
        return parse_number(s, pos)
    elseif s:sub(pos, pos + 3) == "true" then
        return true, pos + 4
    elseif s:sub(pos, pos + 4) == "false" then
        return false, pos + 5
    elseif s:sub(pos, pos + 3) == "null" then
        return nil, pos + 4
    end
    error("unexpected character at byte " .. pos)
end

function json.decode(text)
    if type(text) ~= "string" then error("json.decode expects a string") end
    local value, pos = parse_value(text, 1)
    pos = skip_ws(text, pos)
    if pos <= #text then error("unexpected trailing data at byte " .. pos) end
    return value
end

return json
