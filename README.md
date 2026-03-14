# Agent Skill 仓库说明

这个仓库用于维护多个 skill（而不是单一 skill），采用 monorepo 结构。

- `packages/`：skill 源码目录（可包含多个 skill）
- `skills/`：skill 运行目录（可包含多个 skill）
- `AGENTS.md`：给 AI 代理的 skill 编写规范
- `README.md`：给人类读者的仓库说明（本文件）

## 目录约定

```text
agent-skill/
├── AGENTS.md
├── README.md
├── package.json
├── tsconfig.json
├── packages/
│   └── <skill-name>/
│       ├── SKILL.md
│       ├── package.json
│       ├── tsconfig.json
│       └── scripts/
└── skills/
    └── <skill-name>/
        ├── SKILL.md
        ├── package.json
        ├── scripts/
        └── dist-js/ (可选)
```

说明：

- `packages/<skill-name>/` 与 `skills/<skill-name>/` 可以同时存在多个 skill。
- 每个 skill 的核心文档是 `SKILL.md`。
- `scripts/`、`dist-js/` 等目录是否存在取决于该 skill 的实现方式。

## 已配置命令

根目录 `package.json` 当前只有一个脚本命令：

```bash
npm run typecheck
```

该命令执行：

```bash
tsc --build --noEmit
```

## 文档分工

- 给 AI 代理的 skill 编写规范：`AGENTS.md`
- 给人类读者的仓库说明：`README.md`（本文件）
- 具体 skill 的使用与触发描述：各 skill 目录下的 `SKILL.md`
