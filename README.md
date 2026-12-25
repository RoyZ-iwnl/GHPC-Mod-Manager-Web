# GHPC Mod Manager Web

[![中文版本](https://img.shields.io/badge/README-%E4%B8%AD%E6%96%87-red)](README.zh-CN.md) | [![English Version](https://img.shields.io/badge/README-English-blue)](README.md)

The official website and mod compatibility repository for **GHPC Mod Manager** — a mod management tool for Gunner, HEAT, PC!

🌐 **Website**: [GHPC.DMR.gg](https://GHPC.DMR.gg/)  
🚀 **Desktop App**: [GHPC-Mod-Manager](https://github.com/RoyZ-iwnl/GHPC-Mod-Manager)  
📋 **Full Mod Catalog**: [Browse on the website](https://GHPC.DMR.gg/)

## What's in this repo

| Path | Purpose |
|------|---------|
| `config/modconfig.json` | Mod metadata list (name, release URL, install method, …) |
| `config/mod_i18n.json` | Bilingual translations for mod config options |
| `config/main.json` | Global config: data source URLs, GitHub proxy servers |
| `sample_config/` | Annotated templates for contributors |
| `index.html` / `style.css` / `app.js` | Website frontend |

## Contributing

Want to add a mod to the catalog? See **[mod submission guide](docs/MOD_SUBMISSION.md)** for the full guide, including:

- How to fill out `modconfig.json`
- Valid ZIP archive structures for release assets
- How the manager handles GitHub pre-releases (stable only by default, opt-in in Settings)
- How to add config option translations

## Credits

**Developed by**: DrakeX_ (AKA RoyZ)  
[Bilibili](https://space.bilibili.com/3493285595187364) · [GitHub](https://github.com/RoyZ-iwnl/GHPC-Mod-Manager)
