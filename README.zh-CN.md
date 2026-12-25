# GHPC Mod Manager Web

[![中文版本](https://img.shields.io/badge/README-%E4%B8%AD%E6%96%87-red)](README.zh-CN.md) | [![English Version](https://img.shields.io/badge/README-English-blue)](README.md)

**GHPC Mod Manager** 的官方网站仓库，同时也是 mod 兼容性配置仓库。管理器客户端从这里拉取 mod 列表、安装配置和双语翻译数据。

🌐 **网站**：[GHPC.DMR.gg](https://GHPC.DMR.gg/)  
🚀 **桌面客户端**：[GHPC-Mod-Manager](https://github.com/RoyZ-iwnl/GHPC-Mod-Manager)  
📋 **完整 mod 目录**：[在网站浏览](https://GHPC.DMR.gg/)

## 仓库结构

| 路径 | 用途 |
|------|------|
| `config/modconfig.json` | mod 元数据列表（名称、Release 地址、安装方式等） |
| `config/mod_i18n.json` | mod 配置项的中英双语翻译 |
| `config/main.json` | 全局配置：数据源 URL、GitHub 加速节点列表 |
| `sample_config/` | 带注释的贡献者模板文件 |
| `index.html` / `style.css` / `app.js` | 网站前端 |

## 提交新 mod 适配

想把你的 mod 加入目录？查看 **[MOD 提交指南](docs/MOD_SUBMISSION.zh-CN.md)** 获取完整指南，涵盖：

- `modconfig.json` 各字段填写方法
- Release 附件（ZIP/DLL）的有效结构
- GitHub pre-release（预发布版）的处理方式（默认不接收，可在设置中开启）
- 配置项翻译文件的写法

## 制作人员

**开发者**：DrakeX_ (AKA RoyZ)  
[Bilibili](https://space.bilibili.com/3493285595187364) · [GitHub](https://github.com/RoyZ-iwnl/GHPC-Mod-Manager)
