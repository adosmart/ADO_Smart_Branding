# 开发与发布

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

浏览器测试默认使用 `/usr/bin/chromium`；可设置 `CHROMIUM_PATH`。仅开发者需要构建，已构建模块位于 `custom_components/ado_smart_branding/frontend/branding.js`。`frontend/compat.js` 是唯一 HA DOM 兼容层。详见 [研究记录](RESEARCH.md) 和 [开发验证](VALIDATION.md)。

GitHub Actions 运行 Python 与 Chromium 测试、校验构建产物一致性并生成安装 ZIP。正式发布前先确认目标仓库和权限，再手动运行 **Prepare draft release**（标签须匹配 manifest 版本）；流程只创建草稿 Release，审核后由负责人发布。建议为 GitHub `release` environment 配置审核人。HACS 从仓库的 custom_components 目录安装；无需在客户环境构建。

本地安装包生成到 `dist/`，文件名包含集成版本。MIT 许可证。参考研究来自 MIT 项目 [ha-custom-branding](https://github.com/DELACROZ/ha-custom-branding)，本项目独立实现。
