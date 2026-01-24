# Changeset Creation Guide

## When to Create a Changeset

### 1. Identify Affected Packages

Determine which packages are affected by your changes.

### 2. Changeset Required When

All of the following conditions must be met:

1. **Target packages** (not in ignore list):
   - `@dlh/erd-viewer-cli`
   - `@dlh/erd-viewer-core`
   - `@dlh/erd-viewer-schema`
   - `@dlh/erd-viewer-ui`

2. **User-facing changes**:
   - New features
   - Bug fixes
   - API changes
   - Performance improvements
   - Behavioral changes

### 3. Changeset Not Required

- **Ignored packages**:
  ```
  @dlh/erd-viewer-agent, @dlh/erd-viewer-app, @dlh/erd-viewer-docs,
  @dlh/erd-viewer-figma-to-css-variables, @dlh/erd-viewer-db,
  @dlh/erd-viewer-storybook, @dlh/erd-viewer-github,
  @dlh/erd-viewer-schema-bench
  ```

- **Non-user-facing changes**:
  - Internal refactoring (no external API changes)
  - Test additions/modifications only
  - Development tooling changes
  - Comments or documentation only
  - Internal type definition improvements

## How to Create a Changeset

### 1. Determine Version Type

- **major**: ❌ Not allowed – we’re in 0.x
- **minor**: New features or breaking changes
- **patch**: Bug fixes, small improvements

Note: We're in 0.x – no major bumps.
While breaking changes are technically allowed in 0.x under SemVer, we treat them as minor version updates for consistency.
### 2. Create Changeset File

```
.changeset/[descriptive-change-name].md
```

### 3. Format

```markdown
---
"@dlh/erd-viewer-package-name": version-type(minor|patch)
---

- [emoji] Brief description
  - Specific change details
  - Technical details (if necessary)
```

## Examples

### New Feature (minor)
```markdown
---
"@dlh/erd-viewer-schema": minor
---

- ✨ Add support for Rails inline index syntax in schema.rb parser
  - Support inline index declarations: `t.string "name", index: true`
  - Handle unique indexes: `t.text "mention", index: { unique: true }`
  - Parse custom index names: `t.string "slug", index: { name: "custom_name" }`
  - Support index types: `t.string "email", index: { using: "gin" }`
```

### Bug Fix (patch)
```markdown
---
"@dlh/erd-viewer-core": patch
---

- 🐛 Fix table position not persisting after page reload
  - Store table positions in local storage
  - Restore positions when ERD is re-rendered
```


## Emoji Guide

- ✨ New feature
- 🐛 Bug fix
- 💥 Breaking change
- ⚡ Performance improvement
- ♻️ Code improvement
- 🔧 Configuration/options

## Decision Examples

### Changeset Required
- ✅ Adding new syntax support to parser
- ✅ Fixing user-facing bugs
- ✅ Adding new CLI options
- ✅ Fixing UI component display issues

### Changeset Not Required
- ❌ Adding test cases only
- ❌ Internal refactoring (no API changes)
- ❌ TypeScript type improvements only
- ❌ Development environment config changes
