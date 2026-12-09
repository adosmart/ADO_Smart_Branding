# ADO Smart Branding

[繁體中文（香港）](README.zh-HK.md) · [English](README.en.md) · [版本发布](https://github.com/adosmart/ADO_Smart_Branding/releases)

ADO Smart Branding 是面向智能家居项目交付的 Home Assistant 品牌管理集成。管理员可统一配置 Home Assistant 网页的品牌标志、标题和欢迎语，并将已保存的品牌配置复用到其他实例。

- **适用版本**：Home Assistant 2026.12.0 或更新版本
- **默认品牌**：ADO Smart System
- **集成标识**：`ado_smart_branding`

## 功能

| 显示位置 | 可配置内容 |
| --- | --- |
| 侧边栏 | 使用随主题切换的 ADO 标志，上传替代标志，或显示自定义品牌名称 |
| 浏览器标签页 | 设置标签页标题和图标 |
| 加载页 | 选择 ADO、Home Assistant 或自定义标志。ADO 品牌模式下默认隐藏底部文字，也可设置自定义文字 |
| 登录页 | 独立配置登录标志和欢迎语 |

品牌管理页面支持简体中文、香港繁体中文和英文，提供浅色、深色及跟随系统三种外观。配置和图片保存在 Home Assistant 本地实例中。

## 安装与更新

### 通过 HACS 安装

1. 在 **HACS → 自定义仓库** 中添加 `https://github.com/adosmart/ADO_Smart_Branding`，类别选择 **集成**。
2. 下载 **ADO Smart Branding** 并重启 Home Assistant。
3. 在 **设置 → 设备与服务 → 添加集成** 中搜索并添加 **ADO Smart Branding**。
4. 使用管理员账号从侧边栏打开 **ADO Smart Branding**。

后续可在 HACS 中更新。更新后重启 Home Assistant，再刷新网页或重新打开 Companion App。

### 手动安装

从 [版本发布](https://github.com/adosmart/ADO_Smart_Branding/releases) 下载所需版本的源代码，将其中完整的 `custom_components/ado_smart_branding` 目录复制到 Home Assistant 配置目录下的 `custom_components/`。重启后，从「设备与服务」添加集成。发布源码已包含构建好的前端。

## 配置与恢复

在品牌管理页面编辑并查看预览，点击 **保存设置** 应用。加载页与登录页的变化可在重新打开对应网页后查看。上传支持静态 PNG、JPEG 和 WebP，每张图片不超过 2 MiB。

在 **更多选项** 中，可以使用以下操作：

- **恢复 ADO 默认品牌**：先预览 ADO 默认配置，点击「保存设置」后应用。加载页底部文字默认隐藏。
- **恢复 Home Assistant 原始品牌**：确认后立即还原并保存。
- **导出已保存配置**：下载包含品牌设置和图片的 JSON 文件。导出范围仅限品牌数据，账号、令牌、实体及设备配置不在其中。
- **导入品牌配置**：在目标实例导入 JSON 文件，检查预览后保存。

卸载前可先导出品牌配置。删除集成会清除该实例保存的品牌设置。

## 兼容范围

品牌设置适用于 Home Assistant 网页，包括 Companion App 内嵌的 Home Assistant 网页。App 原生启动画面、下拉刷新指示器和手机桌面图标由客户端控制。移动网页布局已通过浏览器验证，iOS 和 Android Companion 真机仍待验证。详见 [验证记录](docs/VALIDATION.md)。

## 项目资料

[更新记录](CHANGELOG.md) · [开发与发布](docs/DEVELOPMENT.md) · [问题反馈](https://github.com/adosmart/ADO_Smart_Branding/issues)

本项目采用 [MIT 许可证](LICENSE)。
