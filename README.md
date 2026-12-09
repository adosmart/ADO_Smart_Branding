# ADO Smart Branding

[繁體中文（香港）](README.zh-HK.md) · [English](README.en.md)

轻量、本地运行的 Home Assistant 企业品牌集成。默认品牌 **ADO Smart System**，Domain：`ado_smart_branding`。自带已构建前端，安装者无需 Node.js 或编译。

当前版本 **0.3.0**。支持基线 HA **2026.12+**，已在 **Core 2026.12.1 / Frontend 20261125.5** 的 Linux x86-64 测试实例中验证。其他平台的测试状态见 [验证记录](docs/VALIDATION.md)。

## 功能

- 侧边栏默认显示随主题切换的 ADO 标志，可上传一张图片替换。填写品牌名称时显示文字。
- 浏览器标签页默认使用深浅自适应 ADO 图标，可上传替换，标题可单独自定义。
- 管理员专属图形化页面：实时草稿预览、保存、取消、逐项恢复、恢复原始 HA 品牌及 ADO 默认品牌。
- 本地图片上传、更换、预览和删除；版本化 JSON 品牌包导入／导出，包含图片，无需 YAML 和 www 目录。
- 简体中文、香港繁体中文、英文；默认跟随 HA 用户语言。管理页面主题默认跟随 HA，也可选浅色、深色或系统。
- 页面语言／主题仅保存在当前浏览器、当前管理员账号下，不更改任何 HA 用户设置。

加载页和登录页可单独选择 HA 原样、透明 ADO 标志或上传图片。加载页底部支持保留、隐藏和自定义，登录页欢迎语可编辑。保存后刷新网页可查看效果。Companion 内部网页可使用同一前端机制，但 **iOS/Android 真机尚未验证**；不修改原生应用名称、手机主屏幕图标。移动端侧边栏关闭时品牌也随之隐藏，这是 HA 原有布局。

## 安装

### HACS 自定义仓库（代码推送并发布后可用）

1. HACS → 自定义仓库，添加公司确认的仓库 URL，类别选 **Integration**。当前检出目标为 `https://github.com/adosmart/ADO_Smart_Branding`；已确认使用此现有仓库。
2. 下载 **ADO Smart Branding**，重启 HA。
3. 设置 → 设备与服务 → 添加集成 → **ADO Smart Branding**。
4. 管理员打开侧边栏 **ADO Smart Branding**。

HACS 只能访问公开仓库。此项目不会修改公司仓库的可见性。私有仓库请采用手动安装。尚未实测远端 HACS 下载／更新；发布状态以仓库 Releases 页面为准。

### 手动安装

将项目的 `custom_components/ado_smart_branding` 整个目录复制到 `/config/custom_components/ado_smart_branding`，重启 HA，按上面步骤添加集成。发布 ZIP 可解压到配置目录；确认没有多套嵌套的 custom_components。

HA OS、Container、Green 使用相同的 custom integration 布局；Python 和 Pillow 使用 HA 自带版本，没有架构专属依赖或外部服务。ARM64、Green 和 HA OS 尚未实机验证。

## 配置与恢复

在管理页修改，右侧即时预览，点击 **保存设置** 后向所有在线用户自动推送。未保存内容只存在页面内。**取消修改**重新加载服务器最新配置。两个管理员同时编辑时，较旧 revision 会被拒绝，避免无声覆盖。

文字留空／点击单项 **恢复原始设置**，保存后恢复 HA 本来显示。删除图片会恢复对应原始资源；未上传深色 Logo 时使用浅色 Logo。**恢复 Home Assistant 原始品牌**经确认后立即保存完整恢复结果；**使用 ADO 默认品牌**先修改草稿，保存后生效。

图片支持静态 PNG、JPEG、WebP；每张不超过 2 MiB、每边不超过 4096、总像素不超过 800 万。服务器完整解码并重新编码 PNG，移除元数据。拒绝 SVG、ICO、动画及损坏图片。可将 ICO 转为 PNG 后上传。图标名称使用 `mdi:home` 等 `mdi:` 标识。

已打开的浏览器或 Companion 网页可能保留 favicon 缓存；如未更新请刷新。首次安装／代码更新需要重启 HA 和刷新网页；单纯保存品牌设置无需重启。

## 客户项目导入／导出

**导出已保存配置**下载 `ado-smart-branding.json`，含品牌字段和已上传的图片；不含管理页面个人偏好、HA 账号、密码、令牌、实体、设备或实例地址。上传图片仍应避免含有私密内容；品牌图片通过本地公开只读图片端点提供。

另一实例选择 **导入品牌配置**，预览后保存。最大包大小 15 MiB。未知字段、未知版本、非法图片会被拒绝，现有已保存配置保持不变。导出只包含已经保存的配置，不包括草稿。

## 存储、更新与卸载

所有配置及图片持久化在 `/config/.storage/ado_smart_branding`，使用 HA Store 原子写入。正常集成更新不会覆盖此文件，HA 重启后恢复。HA 全量备份可包含该存储；无需手动编辑。

设置 → 设备与服务 → ADO Smart Branding → 删除，在线网页会尽可能恢复原始显示；离线或休眠客户端请刷新。删除集成会清除品牌存储，必要时先导出。之后再通过 HACS 删除代码。临时禁用不会清除配置。不修改 HA 核心文件或其他集成。

## 开发和发布

Python **3.14.2+**（当前测试 3.14.10），Node.js **24**：

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r requirements-dev.lock
npm ci
npm run build
ruff check custom_components tests scripts
python -m pytest -q
npm test
python scripts/package.py
```

浏览器测试默认使用 `/usr/bin/chromium`；可设置 `CHROMIUM_PATH`。仅开发者需要构建，已构建模块位于 `custom_components/ado_smart_branding/frontend/branding.js`。`frontend/compat.js` 是唯一 HA DOM 兼容层。详见 [研究记录](docs/RESEARCH.md) 和 [开发验证](docs/VALIDATION.md)。

GitHub Actions 运行 Python 与 Chromium 测试、校验构建产物一致性并生成安装 ZIP。正式发布前先确认目标仓库和权限，再手动运行 **Prepare draft release**（标签须匹配 manifest 版本）；流程只创建草稿 Release，审核后由负责人发布。建议为 GitHub `release` environment 配置审核人。HACS 从仓库的 custom_components 目录安装；无需在客户环境构建。

本地安装包位于 `dist/ado-smart-branding-0.3.0.zip`。MIT 许可证。参考研究来自 MIT 项目 [ha-custom-branding](https://github.com/DELACROZ/ha-custom-branding)，本项目独立实现。


### ADO Smart Connect 图标

从 0.3.1 起，启用品牌管理后，HA 应用信息页与应用列表中的 ADO Smart Connect 图标会使用透明 ADO 标志，并跟随 HA 深浅模式切换。此适配只在配置页面处理 Connect 的原生图标，不改变其他应用图标。配合 Connect 1.0.3，可统一其 Web 页眉与原生应用图标。
