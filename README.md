# Wayne's Video Controller & Snapshot

一个功能强大且美观的网页视频播放速度控制、逐帧微调、网页全屏与高分辨率截图（支持复制到剪贴板）的浏览器扩展程序。

同时支持打包为 Firefox (XPI) 和 Chrome / Edge / Opera (ZIP) 格式，并提供快捷键自定义与 CORS 自动跨域代理修复功能。

---

## 核心特性

- **视频速度调节**：支持从 0.0625x 到 16x 的无级变速，默认调节步长为 0.25x，并支持一键恢复到默认速度或上一变速。
- **快速快进/快退**：内置 5 秒与 30 秒两个档位的快进与快退，方便快速浏览或精细回放。
- **逐帧微调（Frame-by-Frame）**：支持向后逐帧和向前逐帧播放（按 30fps 计算），极其适合记录、细节捕捉或动画分析。
- **高清画面截图**：
  - **一键复制**：将当前帧直接以 PNG 格式复制到系统剪贴板。
  - **一键下载**：自动按照 `Snapshot_[域名]_[网页标题]_[时间戳].png` 的规范格式进行保存。
  - **CORS 跨域自动修复**：自动识别受跨域保护（SecurityError）的视频源，尝试通过置入 `crossorigin="anonymous"` 重新加载以提取画面，大幅度提高截图成功率。
- **网页全屏（Web Fullscreen）**：支持将视频容器扩展至整个浏览器视口，并能突破部分网站复杂的 CSS 层级限制。
- **悬浮交互式控制条**：
  - 自动检测网页中的 video 元素，并在鼠标悬停或调节播放状态时显示控制条。
  - 支持自由拖拽位置，避免遮挡网页关键元素。
  - 拥有极简且富有科技感的设计、平滑微动动画和自动合并防刷屏的 Toast 气泡提醒。
- **默认小键盘热键（Hotkeys）**：为了防止冲突，默认数字键均绑定在小键盘（Numpad）上。

---

## 默认快捷键

| 功能 | 默认快捷键（小键盘） | 说明 |
| :--- | :--- | :--- |
| **减速 (-0.25x)** | `Numpad -` | 减慢播放速度 |
| **加速 (+0.25x)** | `Numpad +` | 加快播放速度 |
| **重置/恢复速度** | `Numpad 0` | 恢复 1.0x 或切换回之前的速度 |
| **后退 5 秒** | `Numpad 4` | 视频后退 5 秒 |
| **前进 5 秒** | `Numpad 6` | 视频前进 5 秒 |
| **后退 30 秒** | `Numpad 7` | 视频后退 30 秒 |
| **前进 30 秒** | `Numpad 9` | 视频前进 30 秒 |
| **上一帧 (Prev Frame)** | `Numpad /` | 视频暂停并后退一帧 |
| **下一帧 (Next Frame)** | `Numpad *` | 视频暂停并前进一帧 |
| **复制截图** | `Numpad 5` | 捕获当前帧并复制到剪贴板 |
| **网页全屏** | `Numpad 3` | 切换网页全屏模式 |
| **显示/隐藏控制条** | `Numpad 1` | 全局切换控制悬浮条的隐藏和显示 |

提示：所有快捷键和调节步长均可在“扩展选项”页面中进行高度自定义修改。在输入框或可编辑区域输入时，快捷键会自动失效以防误触。

---

## 安装与部署

### 1. 开发者模式载入 (Chrome / Edge / Brave 等)
1. 打开浏览器并导航至 `chrome://extensions/`。
2. 开启右上角的 "开发者模式" (Developer mode)。
3. 点击 "加载已解压的扩展程序" (Load unpacked)。
4. 选择当前项目的根目录文件夹。

### 2. Firefox 载入
1. 打开 Firefox 并导航至 `about:debugging#/runtime/this-firefox`。
2. 点击 "临时载入附加组件..." (Load Temporary Add-on...)。
3. 选择项目根目录下的 `manifest.json` 文件。

---

## 打包构建方式

项目提供了一个 PowerShell 脚本 build_xpi.ps1，可在 Windows 下一键构建打包分发包。

它会自动适配 Manifest V3 在 Chrome 和 Firefox 上的差异：
- **Firefox 版本** 会保留 Gecko ID 以及 `background.scripts` 并在 `dist/` 下输出 `waynes-video-controller.xpi`。
- **Chrome 版本** 会转换 `background` 为 `service_worker` 规范，移出 Firefox 独占配置并在 `dist/` 下输出 `waynes-video-controller.zip`。

### 运行打包脚本：
打开 PowerShell 并定位至项目根目录，运行：
```powershell
./build_xpi.ps1
```
打包成功后，可在 `dist/` 文件夹下找到编译产物。

---

## 项目结构

```text
├── content/               # 注入网页的脚本与样式 (控制逻辑、网页全屏、截图处理等)
│   ├── content.js
│   └── content.css
├── popup/                 # 点击浏览器工具栏扩展图标时的弹窗页面
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
├── options/               # 扩展的详细设置页面
│   ├── options.html
│   └── options.js
├── icons/                 # 扩展图标文件夹 (SVG格式)
├── dist/                  # 打包输出文件夹（被 .gitignore 忽略）
├── background.js          # 后台运行服务 (辅助下载与跨域通信)
├── manifest.json          # 扩展清单定义
├── build_xpi.ps1          # 自动化构建打包脚本
└── .gitignore             # 忽略打包文件及临时文件
```

---

# Wayne's Video Controller & Snapshot (English)

A browser extension featuring video playback speed control, frame-by-frame navigation, web fullscreen, and high-resolution video frame capturing (with clipboard copy support).

Supports packaging for Firefox (XPI) and Chrome / Edge / Opera (ZIP) formats, customizable hotkeys, and automated CORS proxy handling for cross-origin media sources.

---

## Features

- **Speed Adjustment**: Seamless speed scaling from 0.0625x up to 16x with a default step of 0.25x. Includes a quick toggle to reset speed or return to the previous rate.
- **Fast Rewind & Forward**: Standard 5-second and 30-second skip intervals for efficient navigation.
- **Frame-by-Frame Navigation**: Step backwards and forwards frame-by-frame (calculated at 30 FPS) for precise control, ideal for online courses, detail checking, or animation studies.
- **High-Definition Screenshot capturing**:
  - **Copy to Clipboard**: Copies the captured frame directly as a PNG to the system clipboard.
  - **Save to Disk**: Downloads the image named automatically as `Snapshot_[domain]_[title]_[timestamp].png`.
  - **CORS Bypass**: Automatically attempts to set `crossorigin="anonymous"` and reload when frame capture is blocked by cross-origin policies.
- **Web Fullscreen**: Maximizes the video element container to fill the browser viewport, bypassing complex CSS layout restrictions (Z-index, transform, and overflow limitations).
- **Interactive Floating Overlay**:
  - Automatically attaches controls to detected `<video>` elements, showing on hover or playback rate adjustments.
  - Supports dragging to reposition, keeping controls clear of critical video content.
  - Minimalistic design featuring micro-interactions and debounced Toast notifications.
- **Numpad Hotkeys**: Numeric shortcuts are mapped to the Numpad by default to minimize conflicts with standard page interactions.

---

## Default Hotkeys

| Function | Default Hotkey (Numpad) | Description |
| :--- | :--- | :--- |
| **Decrease Speed (-0.25x)** | `Numpad -` | Slow down video playback speed |
| **Increase Speed (+0.25x)** | `Numpad +` | Speed up video playback speed |
| **Reset Speed** | `Numpad 0` | Reset playback speed to 1.0x or switch back to last speed |
| **Rewind 5s** | `Numpad 4` | Rewind video by 5 seconds |
| **Forward 5s** | `Numpad 6` | Forward video by 5 seconds |
| **Rewind 30s** | `Numpad 7` | Rewind video by 30 seconds |
| **Forward 30s** | `Numpad 9` | Forward video by 30 seconds |
| **Prev Frame** | `Numpad /` | Pause playback and move back one frame |
| **Next Frame** | `Numpad *` | Pause playback and move forward one frame |
| **Copy Snapshot** | `Numpad 5` | Capture current frame and copy to clipboard |
| **Web Fullscreen** | `Numpad 3` | Toggle web fullscreen mode |
| **Toggle Overlay** | `Numpad 1` | Globally toggle hover controller overlay visibility |

Note: All hotkeys and rate adjustment increments are customizable via the Options page. Shortcuts are disabled automatically while typing in input fields or text editors.

---

## Installation & Deployment

### 1. Developer Mode Loading (Chrome / Edge / Brave / etc.)
1. Open the browser and go to `chrome://extensions/`.
2. Enable "Developer mode" in the top-right corner.
3. Click "Load unpacked".
4. Select the project root folder.

### 2. Firefox Loading
1. Open Firefox and go to `about:debugging#/runtime/this-firefox`.
2. Click "Load Temporary Add-on...".
3. Select the `manifest.json` file in the project root folder.

---

## Building and Packaging

The project includes a PowerShell script build_xpi.ps1 to generate release packages on Windows.

It reconciles differences between Chrome and Firefox Manifest V3 specifications:
- **Firefox Build**: Retains Gecko IDs, specifies `background.scripts`, and outputs to `dist/waynes-video-controller.xpi`.
- **Chrome Build**: Transforms background handlers into `service_worker` scripts, removes Firefox-specific keys, and outputs to `dist/waynes-video-controller.zip`.

### To run the build script:
Run the following command in PowerShell from the project root:
```powershell
./build_xpi.ps1
```
Upon completion, the compiled builds will be located in the `dist/` directory.

---

## Project Structure

```text
├── content/               # Injected scripts and stylesheets (controls, fullscreen, snapshot capturing)
│   ├── content.js
│   └── content.css
├── popup/                 # Extension toolbar action popup page
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
├── options/               # Extension configuration/settings page
│   ├── options.html
│   └── options.js
├── icons/                 # Extension toolbar icons (SVG format)
├── dist/                  # Output directory for package files (ignored by git)
├── background.js          # Background scripts (handles download requests and messaging)
├── manifest.json          # Extension manifest configurations
├── build_xpi.ps1          # Automatic build and packing utility script
└── .gitignore             # Git ignore file configurations
```

---

## License

Under MIT License. Created by Wayne.
