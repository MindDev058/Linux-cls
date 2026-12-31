# Linux-cls

Cross-platform terminal clear command. Use `cls` on Windows, Linux, and macOS without ever thinking about which command your operating system expects.

```
# Windows
> cls

# Linux / macOS
$ cls
```

Both do exactly the same thing: they clear your terminal screen.

---

## Table of Contents

1. [Features](#features)
2. [Installation](#installation)
   - [Global installation (recommended)](#global-installation-recommended)
   - [Local usage](#local-usage)
   - [npx / one-shot](#npx--one-shot)
3. [Usage](#usage)
   - [Basic](#basic)
   - [Options](#options)
4. [Advanced Documentation](#advanced-documentation)
   - [How it works under the hood](#how-it-works-under-the-hood)
   - [Programmatic API](#programmatic-api)
   - [Shell aliases and functions](#shell-aliases-and-functions)
   - [CI / automation](#ci--automation)
   - [Portable / no-install](#portable--no-install)
5. [Update Checker & Update System](#update-checker--update-system)
   - [Checking for updates](#checking-for-updates)
   - [Automatic updating](#automatic-updating)
   - [Local scripts folder](#local-scripts-folder)
6. [Project Structure](#project-structure)
7. [Contributing](#contributing)
8. [License](#license)

---

## Features

| Feature | Description |
|---------|-------------|
| **Cross-platform** | Runs `cls` on Windows, `clear` on Linux/macOS. |
| **Zero configuration** | Install once, use everywhere. |
| **ANSI fallback** | If the shell command fails, falls back to ANSI escape sequences (`\x1B[2J\x1B[H`). |
| **CLI flags** | `--version`, `--help`, `--check`, `--update`. |
| **Updatable** | Built-in update checker and local update scripts. |
| **npm package** | Installable via `npm install -g linux-cls`. |

---

## Installation

### Global installation (recommended)

```bash
npm install -g linux-cls
```

After installation you can run `cls` from any terminal on any operating system.

### Local usage

Clone the repository and run the script directly:

```bash
git clone https://github.com/your-github-username/Linux-cls.git
cd Linux-cls
node cls.js
```

Or install it locally in your project:

```bash
npm install git+https://github.com/your-github-username/Linux-cls.git
```

Then add to your `package.json` scripts:

```json
"scripts": {
  "clear": "node node_modules/linux-cls/cls.js"
}
```

### npx / one-shot

No installation needed:

```bash
npx linux-cls
```

---

## Usage

### Basic

```bash
cls
```

### Options

```bash
cls --version     # Show installed version
cls --help        # Show help message
cls --check       # Check if a newer version is available
cls --update      # Check for updates and install them locally
```

---

## Advanced Documentation

### How it works under the hood

`cls.js` detects the operating system using `process.platform`:

| Platform | Command executed |
|----------|------------------|
| `win32` | `cls` |
| `linux` | `clear` |
| `darwin` (macOS) | `clear` |

If `execSync` fails (for example in a restricted environment), it falls back to printing the ANSI escape sequence `\x1B[2J\x1B[H`, which most modern terminals understand.

### Programmatic API

You can require `cls.js` in your own Node.js scripts:

```js
const { clearTerminal } = require("./cls.js");

// clearTerminal is not exported by default in the CLI wrapper.
// For programmatic use, import the logic directly:
```

If you want a reusable module, create `lib/clear.js`:

```js
const { execSync } = require("child_process");
const os = require("os");

function clearTerminal() {
  try {
    if (os.platform() === "win32") {
      execSync("cls", { stdio: "inherit" });
    } else {
      execSync("clear", { stdio: "inherit" });
    }
  } catch (_) {
    process.stdout.write("\x1B[2J\x1B[H");
  }
}

module.exports = { clearTerminal };
```

Usage:

```js
const { clearTerminal } = require("./lib/clear");
clearTerminal();
```

### Shell aliases and functions

Add to your `~/.bashrc`, `~/.zshrc`, or `$PROFILE` (PowerShell):

```bash
# Bash / Zsh
alias cls='node /path/to/Linux-cls/cls.js'
# or, if installed globally:
alias cls='cls'
```

PowerShell (`$PROFILE`):

```powershell
function cls { node "C:\path\to\Linux-cls\cls.js" }
```

### CI / automation

Because `cls` is just a Node.js script, you can use it in CI pipelines:

```yaml
# GitHub Actions example
- name: Clear terminal output
  run: npx linux-cls
```

### Portable / no-install

Copy `cls.js` to a USB drive or network share and run it with Node.js anywhere:

```bash
node /mnt/usb/Linux-cls/cls.js
```

---

## Update Checker & Update System

This project includes an **update checker** and an **update system** so you can always stay on the latest version.

### Checking for updates

```bash
cls --check
```

This contacts the GitHub API, fetches the latest release, and compares it to the version in `package.json`.

### Automatic updating

```bash
cls --update
```

This downloads the latest `cls.js` from the GitHub release, backs up your current version as `cls.js.bak`, replaces it, and bumps the version number in `package.json`.

### Local scripts folder

The actual update logic lives in `scripts/`:

- `scripts/update-checker.js` — checks for updates
- `scripts/updater.js` — downloads and installs updates

**Important:** The `scripts/` folder is **not** published to GitHub. It is listed in `.gitignore` and is intended for local development and private update workflows only. If you want to distribute updates, publish `cls.js` as a GitHub Release asset and point the `OWNER` / `REPO` variables in the scripts to your repository.

---

## Project Structure

```
Linux-cls/
├── cls.js              # Main CLI entry point
├── package.json        # npm package manifest
├── README.md           # This file
├── .gitignore          # Ignores scripts/, node_modules, logs, etc.
└── scripts/            # Local-only, NOT on GitHub
    ├── update-checker.js
    └── updater.js
```

---

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Make your changes and test on Windows, Linux, and macOS.
4. Commit and push: `git push origin feature/your-feature`.
5. Open a Pull Request.

Please update the README and `package.json` version if you change behavior.

---

## License

MIT License. See [LICENSE](LICENSE) for details.

---

> **Tip:** Once installed globally, you never have to remember whether your terminal wants `cls` or `clear` again. Just type `cls` and it works everywhere.
