# Agent Skills

A collection of skills designed for **openclaw**. Each skill is an independent module that can be called by large language models to perform specific tasks.

> **Cantian AI** · https://www.cantian.ai/

## Structure

```
agent-skill/
├── packages/          # Skill source code
│   └── bazi/          # Bazi (Four Pillars) skill
├── skills/            # Packaged skills (for Agent use)
└── bin/               # Build scripts
```

## Available Skills

### Bazi (Four Pillars)

- **Description**: Calculate four pillars, five elements, ten gods, and other fortune-telling information based on solar birth time
- **Use Cases**: Bazi queries, fate analysis, four pillars calculation, solar-to-lunar date conversion
- **Details**: [`packages/bazi/SKILL.md`](packages/bazi/SKILL.md)

## Build Skills

```bash
node bin/build-skills.js <skill-name>
```

Example:

```bash
node bin/build-skills.js bazi
```

After building, the packaged skill will be available in the `skills/` directory for Agent use.
