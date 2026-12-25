# Submit a mod to GHPC Mod Manager

[简体中文](MOD_SUBMISSION.zh-CN.md)

**Just one DLL?** Upload it to a public GitHub Release, append the DLL example in section 3 to [modconfig.json](../config/modconfig.json), then open a PR using section 5. No Git or Node.js installation is needed. The entry appears after merge and catalog sync.

## 1. Before publishing

- Publish a ready-to-install build in your own GitHub repository. Submit only metadata here, not binaries. The manager downloads assets without compiling source; this technical requirement does not establish a licensing policy.
- Download the asset while signed out. GitHub’s automatic `Source code` archives are not uploaded release assets and cannot replace the build.
- Use a new tag such as `v1.2.0` for each release. Keep the DLL name stable and test the downloaded build, not just your development copy.

### How are pre-releases handled?

**Users choose; stable only by default.** The client has a setting for whether to include mod pre-releases. By default it accepts stable releases only, so a release marked as Pre-release on GitHub is not offered to users unless they opt in to pre-releases in Settings. The `/releases/latest` config URL merely identifies the repository.

Mark test builds as Pre-release if you do not want regular users to receive them. Users who have opted in will still see and may install those builds, so never ship a broken asset under a pre-release either. Discovering a version does not guarantee installation: it still needs a matching asset. Keep truly private tests in a draft (not visible anonymously) or a separate unlisted test repository.

## 2. Choose an asset and layout

**Aim for one matching asset.** No match stops installation. One match downloads directly. Multiple matches prompt the user to choose. `TargetFileNameKeyword` is a case-insensitive substring of the uploaded filename, not a wildcard. For `ExampleMod-win.zip` and `ExampleMod-debug.zip`, use `-win.zip`, not `.zip` or `*.zip`. Keep that substring stable across releases.

### DirectRelease: standard MelonLoader mods

A standalone `ExampleMod.dll` is copied to the game's `Mods/` under its original name. For extra files, put the DLL and resource folders side by side at the ZIP root.

The manager looks for `MainBinaryFileName` by filename, falling back to the first DLL. **Only the contents of the selected DLL's directory go into Mods/. Files outside it are skipped.** Multiple DLLs are fine; avoid duplicate main DLL names. With no matching file and no DLL, paths are preserved under `Mods/`.

```text
ExampleMod-v1.2.zip
├── Mods/
│   ├── ExampleMod.dll          → Mods/ExampleMod.dll
│   └── ExampleMod/data.bundle  → Mods/ExampleMod/data.bundle
└── UserData/ExampleMod.cfg     → ✗
```

Here `UserData/` is skipped. `ExampleMod.dll`, `Mods/ExampleMod.dll` and `v1.2/Mods/ExampleMod.dll` all install as `Mods/ExampleMod.dll`. With a root-level DLL, other files at the archive root also go into `Mods/`. Avoid generic filenames that could overwrite other mods' files.

### Replace: game resources

Confirm target paths and backup/restore testing with maintainers first. See the [Replace example](../sample_config/sample_modconfig.jsonc). Set `InstallMethod` to `Replace` and `ReplaceTargetPath` relative to the game root. ZIP paths are preserved: with target `GHPC_Data/StreamingAssets`, package `Audio/example.bank` to install `GHPC_Data/StreamingAssets/Audio/example.bank`. Do not repeat the target directory. For a single file, `ReplaceFileName` can rename it. For multiple destinations, list each path in the PR rather than assuming the DLL template works.

## 3. Add a catalog entry

Add a comma after the last object in [config/modconfig.json](../config/modconfig.json), then append **one** object before the closing `]`. Editing `sample_config/` alone does not change the catalog.

- Replace `OWNER/REPO`, both names and descriptions, and the unique `Id`. Copy a relevant tag from the catalog, preserving case and both translations. Add a new tag only if necessary.
- Replace `YYYYMMDD` with the current game build used by recent entries, not the mod release date. Report the build actually tested separately in the PR.
- Use the main DLL filename only for `MainBinaryFileName`, never its path or the ZIP filename.
- **Write for players, not testers:** the name, description and release notes are shown to mod users and players, not as development-stage test notes. Avoid wording that makes users doubt whether the mod is finished or usable (for example "test build", "for development only", "unverified", or placeholders). Keep the text clear and directly describe what the mod does.

### Single DLL: ExampleMod.dll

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

### ZIP: ExampleMod-v1.2.zip containing ExampleMod.dll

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

Merge applicable fields below into the same object. Reference existing catalog `Id` values, not display names or DLLs. Link any unlisted dependency and explain installation in the PR.

> **Test thoroughly:** Conflicts mean two mods break each other's functionality or crash the game. Dependencies mean a mod requires another mod to function. Please test combinations in-game rather than inferring from code alone. If your mod is designed for a specific sound pack or another mod, place a [ghpcmm.json](https://github.com/RoyZ-iwnl/GHPC-Mod-Manager/blob/main/docs/mod-creators.md) file in your mod's GitHub repository with a `Recommends` field to suggest pairings. This is **optional**, not required—the Mod Manager will ignore malformed files.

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

## 4. Translate configurable options only

Skip this section if there are no settings. For this generated cfg, add `"ConfigSectionName": "ExampleMod"` to the section 3 object. Use the bracketed section name, not the cfg filename.

```ini
[ExampleMod]
"Display Mode" = "Normal" # Choose a display mode
"Panels" = "Clock" # Select visible panels
```

The example shows the full hierarchy. Append only the `ExampleMod` entry inside the existing `ModConfigs` in [config/mod_i18n.json](../config/mod_i18n.json). Both the key and `ModId` use the catalog `Id`. Do not overwrite or reformat the entire file.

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

Use exact setting keys for `ConfigLabels` and original text after `#` for `ConfigComments`, once per distinct comment. Use the mod's accepted values for single and multiple choices without translating them.

## 5. Open a pull request

[Open a PR with the mod template](https://github.com/RoyZ-iwnl/GHPC-Mod-Manager-Web/compare?expand=1&template=mod_submission.md). Select your fork and branch. If GitHub leaves the description blank, copy the [mod template](../.github/PULL_REQUEST_TEMPLATE/mod_submission.md) into it.

**Browser:** Open [modconfig.json](../config/modconfig.json), click the pencil, fork if prompted, edit on a new branch and select **Commit changes**. Edit translations on the same fork branch if needed. Select **Compare & pull request**, target this repository's `main` and complete the [PR template](../.github/PULL_REQUEST_TEMPLATE/mod_submission.md).

**Local Git:** Clone your fork and create a branch from its root:

```bash
git switch -c add-ExampleMod
```

After editing, optionally check JSON syntax with Node.js (this does not test downloads or paths):

```bash
node -e "require('./config/modconfig.json'); require('./config/mod_i18n.json')"
```

Review the diff for unrelated edits, push and open a PR on GitHub:

```bash
git add config/modconfig.json config/mod_i18n.json
git commit -m "Add ExampleMod"
git push -u origin add-ExampleMod
```

Include the specific release link, asset name, expected paths and test results. Note anything untested.

## 6. Maintaining a listed mod

- **Usually no PR:** new tags, release notes or versioned ZIP names when the keyword still matches exactly one asset and the layout remains compatible.
- **Update the entry:** repository moves, DLL renames, switching from DLL to ZIP, changed destinations, dependencies, conflicts or catalog text. Sync changed cfg sections, keys and comments with the config and translations. Keep the original `Id`.
- **Update missing?** Check public visibility, the new tag and unique asset match, then refresh the client. Caches and different sources can delay updates. Avoid replacing assets under an old tag.
