# 如何提交我的 MOD？

[English](MOD_SUBMISSION.md)

**只有一个 DLL？** 发布公开的 GitHub Release，上传 DLL，把第 3 节的 DLL 模板追加到 [modconfig.json](../config/modconfig.json)，再按第 5 节提交 PR。无需安装 Git 或 Node.js。PR 合并并同步后，管理器才会显示新条目。

## 1. 发布前检查

- 在自己的 GitHub 仓库发布可直接安装的成品。本仓库只收录配置，不要把二进制文件提交到这里。管理器下载附件，不会编译源码；这不代表项目对开源许可另有要求。
- 用未登录的浏览器打开 Release 并下载附件。GitHub 自动生成的 `Source code` 压缩包不属于上传的 Assets，不能代替安装包。
- 每次更新使用新 Tag（如 `v1.2.0`），保持主 DLL 文件名稳定。先用下载到的成品测试，而不是只测试开发目录。

### Pre-release 会被获取吗？

**由用户选择，默认只接收正式版。** 客户端设置中可选择是否包含 Mod 预发布版。默认只接收正式版，在 GitHub 上标记为 Pre-release 的版本不会推送给用户，除非用户自行在设置中开启接收预发布版。配置里的 `/releases/latest` 仅用来标识仓库。

如果不希望普通用户收到测试版，请将其标记为 Pre-release。已开启接收预发布版的用户仍会看到并可能安装这些版本，因此预发布版也不要上传不可用的附件。版本发现和成功安装是两件事，安装还需要匹配的附件。真正不公开的测试请保留为 Draft（普通匿名用户不可见），或使用未收录的独立测试仓库。

## 2. 选择安装包和目录结构

**建议让关键字只匹配一个安装包。** 没有匹配时安装中止；只有一个时直接下载；匹配多个时，管理器会弹窗让用户选择。 `TargetFileNameKeyword` 在上传的附件名中做不区分大小写的子串匹配，不是通配符。若同时发布 `ExampleMod-win.zip` 和 `ExampleMod-debug.zip`，用 `-win.zip` 而不是 `.zip` 或 `*.zip`。后续版本也要保留这段名称。

### DirectRelease：普通 MelonLoader MOD

单个 `ExampleMod.dll` 会以原名复制到游戏的 `Mods/`。有资源文件时用 ZIP，最简单的做法是把主 DLL 和资源目录并排放在 ZIP 根目录。

管理器优先按 `MainBinaryFileName` 查找文件名，找不到时回退到包内第一个 DLL。**主 DLL 所在目录的内容会放进 Mods/，该目录之外的文件会被跳过。** 多个 DLL 可以共存，但不要放多个同名主 DLL。没有 DLL 且没有匹配文件时，包内路径原样保留在 `Mods/` 下。

```text
ExampleMod-v1.2.zip
├── Mods/
│   ├── ExampleMod.dll          → Mods/ExampleMod.dll
│   └── ExampleMod/data.bundle  → Mods/ExampleMod/data.bundle
└── UserData/ExampleMod.cfg     → ✗
```

上例中 `UserData/` 不会安装。`ExampleMod.dll`、`Mods/ExampleMod.dll` 和 `v1.2/Mods/ExampleMod.dll` 三种布局都会得到 `Mods/ExampleMod.dll`。若 DLL 在包根目录，包内其他文件也会写入 `Mods/`，不要附带可能覆盖别的 MOD 的通用文件。

### Replace：替换游戏资源

需要覆盖原文件时，先与维护者确认目标路径、备份和恢复测试。参考 [Replace 示例](../sample_config/sample_modconfig.jsonc)。设置 `InstallMethod` 为 `Replace`，`ReplaceTargetPath` 相对游戏根目录。ZIP 保留内部层级：目标为 `GHPC_Data/StreamingAssets` 时，包内 `Audio/example.bank` 会写入 `GHPC_Data/StreamingAssets/Audio/example.bank`，不要再套一层目标目录。单文件可用 `ReplaceFileName` 指定落地名称。需要同时写入多个位置时，请在 PR 中列出每个目标路径，不要直接套用 DLL 模板。

## 3. 添加目录条目

在 [config/modconfig.json](../config/modconfig.json) 最后一个对象后加逗号，在结尾的 `]` 前追加**一个**对象。不要修改 `sample_config/` 代替正式配置。

- 替换 `OWNER/REPO`、名称、描述和唯一的 `Id`。中英文都要填写；分类从同类条目复制，保留键的大小写和双语文案，没有合适分类时可新建。
- 把 `YYYYMMDD` 换成目录近期条目使用的当前游戏版本号，不是 MOD 发布日期。实际测试版本另填在 PR 里。
- `MainBinaryFileName` 填主 DLL 文件名，不含目录；ZIP 模组也不要填压缩包名。
- **文案面向玩家，而非测试人员：** 名称、简介、更新说明等内容是展示给 MOD 使用者玩家的，不是开发阶段的测试说明。不要出现让用户疑惑该 MOD 是否完成、是否可用的措辞（如"测试版""仅限开发""待验证"或占位文字等），直接、清楚地说明 MOD 的功能即可。

### 单 DLL：ExampleMod.dll

```json
{
  "Id": "ExampleMod",
  "Name": { "en-US": "Example HUD", "zh-CN": "示例界面" },
  "Description": { "en-US": "Adds a clock to the HUD.", "zh-CN": "在游戏界面显示时钟。" },
  "Tags": { "enhancement": { "zh-CN": "游戏增强", "en-US": "Game Enhancement" } },
  "SupportedGameVersions": ["YYYYMMDD"],
  "ReleaseUrl": "https://api.github.com/repos/OWNER/REPO/releases/latest",
  "TargetFileNameKeyword": ".dll",
  "MainBinaryFileName": "ExampleMod.dll",
  "InstallMethod": "DirectRelease"
}
```

### ZIP：ExampleMod-v1.2.zip，内含 ExampleMod.dll

```json
{
  "Id": "ExampleMod",
  "Name": { "en-US": "Example HUD", "zh-CN": "示例界面" },
  "Description": { "en-US": "Adds a clock to the HUD.", "zh-CN": "在游戏界面显示时钟。" },
  "Tags": { "enhancement": { "zh-CN": "游戏增强", "en-US": "Game Enhancement" } },
  "SupportedGameVersions": ["YYYYMMDD"],
  "ReleaseUrl": "https://api.github.com/repos/OWNER/REPO/releases/latest",
  "TargetFileNameKeyword": ".zip",
  "MainBinaryFileName": "ExampleMod.dll",
  "InstallMethod": "DirectRelease"
}
```

有前置或冲突时，将下面需要的字段合并进同一个对象。数组引用目录里的 `Id`，不是显示名或 DLL 名。未收录的依赖请在 PR 中附链接和安装方式。

> **务必测试：** 冲突指两个 mod 会互相破坏功能或导致游戏崩溃，依赖指 mod 必须依赖另一个 mod 才能正常工作。请实际安装组合并测试，不要仅凭代码推断。如果 mod 是针对某个音效 pack 或其他 mod 制作的，可以在 mod 的 GitHub 仓库中放置 [ghpcmm.json](https://github.com/RoyZ-iwnl/GHPC-Mod-Manager/blob/main/docs/mod-creators.md) 文件，用 `Recommends` 字段声明推荐搭配。这是**建议而非要求**，管理器会忽略格式错误的该文件。

```json
{
  "Requirements": [
    "BaseModId"
  ],
  "Conflicts": [
    "OtherModId"
  ]
}
```

## 4. 有 cfg 配置项时添加翻译

没有配置项就跳过。若游戏生成以下 cfg，在第 3 节的对象里加 `"ConfigSectionName": "ExampleMod"`，值取方括号里的段名，不是 cfg 文件名。

```ini
[ExampleMod]
"Display Mode" = "Normal" # Choose a display mode
"Panels" = "Clock" # Select visible panels
```

下例展示完整层级。只将 `ExampleMod` 这一项追加到 [config/mod_i18n.json](../config/mod_i18n.json) 已有的 `ModConfigs` 内，键和 `ModId` 都用目录 `Id`。不要覆盖或重新格式化整个文件。

```json
{
  "ModConfigs": {
    "ExampleMod": {
      "ModId": "ExampleMod",
      "ConfigLabels": {
        "Display Mode": {
          "zh-CN": "显示模式",
          "en-US": "Display Mode"
        },
        "Panels": {
          "zh-CN": "面板",
          "en-US": "Panels"
        }
      },
      "ConfigComments": {
        "Choose a display mode": {
          "zh-CN": "选择显示模式",
          "en-US": "Choose a display mode"
        },
        "Select visible panels": {
          "zh-CN": "选择可见面板",
          "en-US": "Select visible panels"
        }
      },
      "singlechoice": {
        "Display Mode": [
          "Normal",
          "Compact"
        ]
      },
      "multiplechoice": {
        "Panels": [
          "Clock",
          "Status"
        ]
      }
    }
  }
}
```

`ConfigLabels` 按原始配置键匹配，`ConfigComments` 按 `#` 后的原文匹配，重复注释只写一次。单选和多选数组填写 MOD 实际接受的值，不要翻译候选值。

## 5. 提交 PR

[使用 MOD 模板创建 PR](https://github.com/RoyZ-iwnl/GHPC-Mod-Manager-Web/compare?expand=1&template=mod_submission.md)。选择你的 Fork 和提交分支。如果 GitHub 没有自动填入模板，请复制 [MOD 专用模板](../.github/PULL_REQUEST_TEMPLATE/mod_submission.md) 到 PR 描述中。

**网页方式：** 打开 [modconfig.json](../config/modconfig.json)，点击铅笔图标，按提示 Fork 并在新分支编辑。点击 **Commit changes**。如需翻译，在 Fork 的同一分支修改第二个文件。选择 **Compare & pull request**，目标为本仓库 `main`，填写 [PR 模板](../.github/PULL_REQUEST_TEMPLATE/mod_submission.md) 后提交。

**本地方式：** 克隆自己的 Fork，在仓库根目录新建分支：

```bash
git switch -c add-ExampleMod
```

编辑后可用 Node.js 检查 JSON 语法（不验证附件或安装路径）：

```bash
node -e "require('./config/modconfig.json'); require('./config/mod_i18n.json')"
```

确认差异只包含本次改动，再推送分支并在 GitHub 创建 PR：

```bash
git add config/modconfig.json config/mod_i18n.json
git commit -m "Add ExampleMod"
git push -u origin add-ExampleMod
```

请附具体 Release 链接、安装包名称、预期安装路径和测试结果。未测试的步骤请注明。

## 6. 收录后怎么更新？

- **通常不用提 PR：** 新 Tag、更新说明、ZIP 文件名中的版本号变化，只要附件关键字仍唯一匹配且安装布局兼容即可。
- **需要更新配置：** 仓库迁移、DLL 改名、DLL 改 ZIP、安装位置、依赖、冲突或目录文案变化。cfg 段名、选项或注释变化时同步对应配置和翻译，保留原 `Id`。
- **没有看到更新？** 先检查 Release 是否公开、Tag 是否更新、附件是否唯一匹配，再刷新客户端。版本缓存和不同数据源可能导致延迟，不要反复覆盖旧 Tag 的附件。
