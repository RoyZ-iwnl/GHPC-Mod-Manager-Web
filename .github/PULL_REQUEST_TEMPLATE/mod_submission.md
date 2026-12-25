## MOD / Mod

> **面向玩家 / For players:** 名称、简介、更新说明等内容面向 MOD 使用者玩家，而非开发阶段的测试说明，请避免出现让用户疑惑的措辞（如"测试版""仅限开发""待验证"等）。 / Names, descriptions and release notes are shown to mod users and players, not as development-stage test notes. Avoid wording that confuses users (e.g. "test build", "for development only", "unverified").

- 名称、作者和目录 Id / Name, author and catalog Id:
- 功能或变更 / Purpose or changes:
- 仓库与具体 Release 链接 / Repository and release links:
- 实测 GHPC 版本 / Game build tested:

## 安装 / Installation

- 附件名与安装方式 / Asset name and install method:
- 主 DLL 在包内的路径或替换目标 / DLL path in archive or replacement target:
- 前置、冲突与特殊步骤 / Dependencies, conflicts and special steps:
  > **务必测试**：冲突指两个 mod 会互相破坏功能或导致游戏崩溃，依赖指 mod 必须依赖另一个 mod 才能正常工作。请实际安装组合并测试，不要仅凭代码推断。若 mod 有推荐搭配，可使用 [ghpcmm.json](https://github.com/RoyZ-iwnl/GHPC-Mod-Manager/blob/main/docs/mod-creators.md) 在 mod 仓库中配置 `Recommends` 字段。
- cfg 段名与翻译（如有） / Config sections and translations, if any:

## 自检 / Checks

- [ ] 无需登录即可下载，关键字只匹配一个安装包 / Public download, exactly one matching asset
- [ ] 已核对安装后的文件路径 / Checked installed paths
- [ ] 已检查 JSON 和中英文文案 / Checked JSON and both languages
- [ ] 文案面向玩家，无引起用户疑惑的措辞 / User-facing text is written for players with no confusing wording
- [ ] 已测试冲突/依赖组合（如有）/ Conflicts/dependencies tested (if applicable)
- [ ] 已在游戏中测试 / Tested in game

未测试项或已知问题 / Untested steps or known issues:
