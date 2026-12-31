#!/usr/bin/env node
/**
 * cls.js - Cross-platform terminal clear command
 *
 * Works like `cls` on Windows and `clear` on Linux/macOS.
 * Use `cls` everywhere without worrying about the OS.
 *
 * Usage:
 *   node cls.js
 *   cls                 (when installed globally / on PATH)
 *
 * Options:
 *   --version, -v   Show version
 *   --help, -h      Show help
 *   --check         Check for updates
 *   --update        Check and install updates
 */

const { execSync } = require("child_process");
const os = require("os");
const path = require("path");
const fs = require("fs");

const PACKAGE_JSON_PATH = path.resolve(__dirname, "package.json");
var VERSION = "1.0.0";
try {
  VERSION = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, "utf8")).version;
} catch (_) {
  // keep default
}

const REPO = "Linux-cls";
const OWNER = "your-github-username";

function clearTerminal() {
  var platform = os.platform();
  try {
    if (platform === "win32") {
      execSync("cls", { stdio: "inherit" });
    } else {
      execSync("clear", { stdio: "inherit" });
    }
  } catch (err) {
    process.stdout.write("\x1B[2J\x1B[H");
  }
}

function showHelp() {
  var help =
    "cls v" + VERSION + " - Cross-platform terminal clear\n" +
    "\n" +
    "Usage:\n" +
    "  cls\n" +
    "  node cls.js\n" +
    "\n" +
    "Options:\n" +
    "  --version, -v   Show version number\n" +
    "  --help, -h      Show this help message\n" +
    "  --check         Check for available updates\n" +
    "  --update        Check for updates and install them\n" +
    "\n" +
    "Description:\n" +
    "  Clears the terminal screen. On Windows it runs `cls`,\n" +
    "  on Linux/macOS it runs `clear`. Use `cls` on any system\n" +
    "  without having to remember which command to use.\n";
  console.log(help);
}

function showVersion() {
  console.log("cls v" + VERSION);
}

async function checkForUpdates() {
  var fetch;
  try {
    fetch = (await import("node-fetch")).default;
  } catch (_) {
    console.error("Update checker requires node-fetch. Install it with: npm install node-fetch");
    return;
  }

  var url = "https://api.github.com/repos/" + OWNER + "/" + REPO + "/releases/latest";

  try {
    var response = await fetch(url, {
      headers: { Accept: "application/vnd.github+json" },
    });

    if (!response.ok) {
      console.error("Could not reach GitHub API (" + response.status + ").");
      return;
    }

    var data = await response.json();
    var latest = data.tag_name || data.name || "unknown";
    var assets = data.assets || [];

    console.log("Installed version: v" + VERSION);
    console.log("Latest version:    " + latest);

    if (latest === VERSION || latest === "v" + VERSION) {
      console.log("You are up to date.");
    } else {
      console.log("A new version is available!");
      if (assets.length > 0) {
        console.log("Download:");
        assets.forEach(function (asset) {
          console.log("  - " + asset.name + ": " + asset.browser_download_url);
        });
      }
    }
  } catch (err) {
    console.error("Update check failed: " + err.message);
  }
}

async function runUpdater() {
  var scriptPath = path.resolve(__dirname, "scripts", "updater.js");
  if (fs.existsSync(scriptPath)) {
    try {
      execSync('node "' + scriptPath + '"', { stdio: "inherit" });
    } catch (err) {
      console.error("Updater failed: " + err.message);
    }
  } else {
    console.error("Updater script not found. Run `npm install` to fetch local dev scripts, or download it manually.");
  }
}

var args = process.argv.slice(2);

if (args.indexOf("--help") !== -1 || args.indexOf("-h") !== -1) {
  showHelp();
  process.exit(0);
}

if (args.indexOf("--version") !== -1 || args.indexOf("-v") !== -1) {
  showVersion();
  process.exit(0);
}

if (args.indexOf("--check") !== -1) {
  checkForUpdates();
  process.exit(0);
}

if (args.indexOf("--update") !== -1) {
  runUpdater();
  process.exit(0);
}

clearTerminal();
