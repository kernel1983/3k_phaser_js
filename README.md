
## 快速开始

### JS 版本

在项目根目录启动 Python 静态服务器：

```powershell
cd \project\game_folder\
python -m http.server 8000
```

然后浏览器打开：

```text
http://localhost:8000/
```

停止服务器：在终端按 `Ctrl+C`。

> 不要直接双击 `index.html` 用 `file://` 打开。请使用上面的本地静态服务器。

### Lua 版本

1. 从 [Love2D 官网](https://love2d.org/) 下载 Love2D（推荐 11.5 或更高版本）。
2. 解压到一个目录，例如：

```text
C:\project\love-11.5-win64\
```

3. 在项目根目录运行：

```powershell
cd \project\game_folder\
\project\love-11.5-win64\love.exe .
```

