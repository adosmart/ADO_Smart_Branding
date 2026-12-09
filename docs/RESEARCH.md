# 实现研究与边界

研究日期：2026-12-09。实现为独立代码；参考项目用作需求和机制研究，没有复制其实现。

## 参考项目

[DELACROZ/ha-custom-branding](https://github.com/DELACROZ/ha-custom-branding/tree/edcb95c8adef1e44854d05966bd2f2ad35ae4928)，研究提交 `edcb95c8adef1e44854d05966bd2f2ad35ae4928`，manifest 2.2.0。

- MIT 许可证，原版权人为 Marcelo Junior (DELACROZ)。允许商业使用、修改和分发，复制或实质复用时须保留原版权和许可声明。本项目独立实现，采用公司的 MIT 许可证。
- 功能包括登录／加载页面、PWA manifest、Logo、标题、欢迎文字、背景和链接；提供管理面板、上传及 WebSocket 保存。
- 服务器端遍历 aiohttp 路由，通过 `_handler`、`_route`、FileResponse `_path` 等内部成员包装 HTML 响应，注入 CSS/JS、重写 manifest 引用。
- 浏览器端轮询 shadow DOM 的侧边栏 `.title`，并通过 MutationObserver 修改浏览器标题。
- 其 README 声明测试平台为 HA 2026.10.2 HA OS，并明确其他版本的内部接口兼容性风险。不能把这些声明当成本项目验证。
- 本项目不需要登录页、PWA 外壳及加载页品牌，因此无须路由包装、HTML 重写或 manifest 替换。

## 当前稳定版源码

从官方 GitHub release API 确认：Core **2026.12.1**（2026-12-07），Frontend **20261125.5**（2026-12-04）。本项目实际安装的 Core 依赖也固定该前端版本。

研究来源：

- [Core frontend registration](https://github.com/home-assistant/core/blob/2026.12.1/homeassistant/components/frontend/__init__.py)：`add_extra_js_url` / `remove_extra_js_url`、`home` 面板注册、可修改面板 metadata 的官方 API。
- [Custom panel](https://github.com/home-assistant/core/blob/2026.12.1/homeassistant/components/panel_custom/__init__.py)：管理员专用自定义面板。
- [Sidebar](https://github.com/home-assistant/frontend/blob/20261125.5/src/components/ha-sidebar.ts)：`.title`、`#sidebar-panel-home`、`.item-text` 与 `slot=start`。
- [Panel routing](https://github.com/home-assistant/frontend/blob/20261125.5/src/data/panel.ts)：`DEFAULT_PANEL = HOME_PANEL`，旧 `lovelace` 与新 `home` 分离。
- [New home](https://github.com/home-assistant/frontend/blob/20261125.5/src/panels/home/ha-panel-home.ts)：内部生成 home strategy，`mode: generated`，禁止整页 takeover。
- [Dashboard toolbar](https://github.com/home-assistant/frontend/blob/20261125.5/src/panels/lovelace/hui-root.ts)：`.main-title` 和独立子视图。
- [Browser title](https://github.com/home-assistant/frontend/blob/20261125.5/src/state/panel-title-mixin.ts)：路由更新时重设 `document.title`。
- [HA Store](https://github.com/home-assistant/core/blob/2026.12.1/homeassistant/helpers/storage.py)：原子持久化。

## 选择

1. 通过 frontend 模块注册和管理员 custom panel 加载本地构建产物，不修改核心文件、认证机制或服务器路由。
2. 配置及三张重新编码的 PNG 存在一个 `.storage/ado_smart_branding` 文档中。单次 Store 原子写入，成功后才更新内存及广播；revision 防止两个管理员静默覆盖。
3. 通过专用认证 WebSocket 订阅向所有用户推送只读品牌显示信息；写入及导出端点在服务器端检查管理员权限。图片公开可读，供浏览器 favicon 使用；不得上传私密图片。
4. 浏览器兼容层仅遍历已知 HA 外壳 shadow roots，不遍历卡片／实体，不修改 prototype、hass、面板注册信息、默认页面选择或 dashboard strategy。
5. 原始文本节点（保留 Lit 注释）与属性均有恢复记录。删除设置、卸载及禁用时恢复。新增 Logo 和图标单独移除；标题在 HA 路由变化时保留最新原始值。
6. 新版只装饰 `home` 的侧边栏和概览根页工具栏。只有不存在 `home` 时才回退装饰旧 `lovelace`。其他仪表盘、区域子页面、欢迎文字、设备和自动化不动。不会为了改名使用 Lovelace 接管／保存 API，也不使用 `frontend/update_panel`，因此原始面板元数据保留。
7. 兼容层必须使用非公开 DOM 选择器；独立于后端和管理 UI。缺少节点时跳过，捕获异常后撤销本轮装饰，HA 继续工作。每 1.5 秒只扫描固定外壳节点，用于路由、主题及侧边栏重新挂载；不订阅整棵实体 DOM。
8. 便携配置是版本 1 JSON 包（包含 base64 图片），无需 ZIP 解压、不接受路径／URL、不执行导入内容。所有字段为严格白名单，拒绝未知字段；不会导出 HA 账号、令牌或设备配置。图片完整解码、限制尺寸／像素／帧数，重新编码移除 EXIF 和其他元数据。
9. 不处理原生 Companion 应用名称、手机桌面图标、PWA manifest、登录或加载画面。移动端网页侧边栏关闭时，本来就不会显示左上角侧边栏品牌。

## 限制与维护

DOM 接口无官方稳定性承诺。升级 HA 后应重新运行真实 HA 冒烟检查；不匹配时品牌装饰可失效，但不应影响页面导航。支持基线是 2026.12，旧版没有作兼容承诺。

卸载后已打开且在线的网页会恢复；离线／休眠网页需要刷新。停止 HA 或手动删除文件无法通知离线客户端。浏览器 favicon 可能缓存，需要刷新。品牌只在认证后的 HA 网页运行；不会改变登录／加载页面。

[HACS 官方说明](https://github.com/hacs/documentation/blob/main/source/docs/faq/private_repositories.md)：HACS 不支持私有 GitHub 仓库。研究时当前 `adosmart/ADO_Smart_Branding` 的公开 GitHub API 返回 `private: false`。没有修改可见性；如公司选择私有分发，应手动安装，不应擅自公开仓库。
