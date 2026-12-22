# Contributing to qusi

Thanks for your interest in contributing to **qusi** (QuickSimple)! This document provides guidelines and instructions for contributing to this lightweight web framework with native rendering.

## Code of Conduct

This project adheres to the [Contributor Covenant](https://www.contributor-covenant.org). By participating, you are expected to uphold this code. Please report unacceptable behavior to the repository maintainers.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues as you might find out that you don't need to create one. When you are creating a bug report, please include as many details as possible:

- Use a clear and descriptive title
- Provide exact steps to reproduce the behavior
- Describe the observed result and what you expected instead
- Include screenshots if applicable
- Note your environment (OS, Node.js version, browser)

Submit bugs via [GitHub Issues](https://github.com/BarushevEA/evg_tamplater/issues).

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub Issues. When suggesting an enhancement:

- Use a clear and descriptive title
- Provide a detailed description of the proposed feature
- Explain why this enhancement would be useful to most qusi users
- Include examples of how it would work

Label your issue with `enhancement`.

### Pull Requests

1. Fork the repo and create your branch from `main`
2. If you've added code that should be tested, add tests
3. Ensure the test suite passes (`npm test`)
4. Make sure your code follows the existing style conventions
5. Issue the pull request using the Conventional Commits format

## Development Setup

```bash
git clone https://github.com/BarushevEA/evg_tamplater.git
cd evg_tamplater
npm install
```

**Requirements:**
- Node.js >= 22
- npm (comes with Node.js)

Verify your setup by running `npm test`.

## Running Tests

| Command | Description |
|---------|-------------|
| `npm test` | Run all tests |
| `npm run test:unit` | Run unit tests only |
| `npm run smoke` | Run e2e smoke tests (CDP-based, captures screenshots into `tmp/e2e-screenshots/`) |

The smoke test rebuilds demo apps and drives them over Chrome DevTools Protocol, verifying rendering correctness visually.

## Code Style

- **TypeScript**: strict mode is enabled; follow existing type conventions
- **Naming**: use descriptive names for classes, functions, and variables
- **JSDoc**: add documentation comments for public APIs
- **Formatting**: follow the conventions already present in the codebase
- **Imports**: keep imports organized and avoid unused dependencies

When in doubt, look at existing files in `libs/` or `app/` for style reference.

## Commit Messages

This project uses [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>(<scope>): <description>

[optional body]
```

**Types:**
- `feat:` — a new feature
- `fix:` — a bug fix
- `docs:` — documentation only changes
- `chore:` — changes to the build process or auxiliary tools
- `refactor:` — code change that neither fixes a bug nor adds a feature
- `test:` — adding missing tests or correcting existing tests

**Examples:**
```
feat(routing): add nested sub-route support
fix(qsi-for): resolve duplicate keys on list update
docs(readme): clarify qsi-bind usage with objects
chore(build): update webpack to v5.90
```

---

Thank you for contributing! 🎉