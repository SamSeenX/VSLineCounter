/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ([
/* 0 */,
/* 1 */
/***/ ((module) => {

module.exports = require("vscode");

/***/ }),
/* 2 */
/***/ ((module) => {

module.exports = require("fs");

/***/ })
/******/ 	]);
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
var exports = __webpack_exports__;

Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __webpack_require__(1);
const fs = __webpack_require__(2);
function activate(context) {
    // 1. Register our provider
    const lineCountProvider = new LineCountDecorationProvider();
    context.subscriptions.push(vscode.window.registerFileDecorationProvider(lineCountProvider));
    // 2. Refresh decorations when a file is saved
    const onSave = vscode.workspace.onDidSaveTextDocument((doc) => {
        lineCountProvider.fire(doc.uri);
    });
    context.subscriptions.push(onSave);
}
class LineCountDecorationProvider {
    constructor() {
        // Event emitter to let VS Code know when to update a specific file
        this._onDidChangeFileDecorations = new vscode.EventEmitter();
        this.onDidChangeFileDecorations = this._onDidChangeFileDecorations.event;
    }
    // Helper to trigger an update
    fire(uri) {
        this._onDidChangeFileDecorations.fire(uri);
    }
    // The core function: VS Code calls this for every file in the explorer
    provideFileDecoration(uri) {
        // Only process "file" schemes (ignore settings, outputs, etc.)
        if (uri.scheme !== "file") {
            return;
        }
        const config = vscode.workspace.getConfiguration("vsLineCounter");
        if (!config.get("enable", true)) {
            return;
        }
        // Check ignore patterns
        const ignorePatterns = config.get("ignorePatterns", []);
        for (const pattern of ignorePatterns) {
            if (uri.fsPath.includes(pattern)) {
                return;
            }
        }
        try {
            // Read the file synchronously for simplicity in this example
            // (For huge projects, you'd want to cache this or use async)
            const content = fs.readFileSync(uri.fsPath, "utf-8");
            const lines = content.split("\n").length;
            // Format the number (e.g., 1200 -> 1.2k) to fit in the badge
            const badgeText = this.formatCount(lines);
            const badgeColor = config.get("badgeColor", "charts.blue");
            return {
                badge: badgeText,
                tooltip: `${lines} lines`,
                color: new vscode.ThemeColor(badgeColor), // Choose your color
                propagate: false, // Don't apply this to folders
            };
        }
        catch (error) {
            // If we can't read the file (e.g. permission error), do nothing
            return;
        }
    }
    // Helper to make big numbers look nice in the tiny badge
    formatCount(count) {
        if (count < 1000)
            return count.toString();
        return (count / 1000).toFixed(1) + "k";
    }
}
function deactivate() { }

})();

var __webpack_export_target__ = exports;
for(var __webpack_i__ in __webpack_exports__) __webpack_export_target__[__webpack_i__] = __webpack_exports__[__webpack_i__];
if(__webpack_exports__.__esModule) Object.defineProperty(__webpack_export_target__, "__esModule", { value: true });
/******/ })()
;
//# sourceMappingURL=extension.js.map