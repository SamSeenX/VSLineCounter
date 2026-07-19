import * as vscode from "vscode";
import * as fs from "fs";

export function activate(context: vscode.ExtensionContext) {
  // 1. Register our provider
  const lineCountProvider = new LineCountDecorationProvider();
  context.subscriptions.push(
    vscode.window.registerFileDecorationProvider(lineCountProvider),
  );

  // 2. Refresh decorations when a file is saved
  const onSave = vscode.workspace.onDidSaveTextDocument((doc) => {
    lineCountProvider.fire(doc.uri);
  });

  context.subscriptions.push(onSave);
}

class LineCountDecorationProvider implements vscode.FileDecorationProvider {
  // Event emitter to let VS Code know when to update a specific file
  private _onDidChangeFileDecorations = new vscode.EventEmitter<
    vscode.Uri | vscode.Uri[]
  >();
  readonly onDidChangeFileDecorations = this._onDidChangeFileDecorations.event;

  // Helper to trigger an update
  fire(uri: vscode.Uri) {
    this._onDidChangeFileDecorations.fire(uri);
  }

  // The core function: VS Code calls this for every file in the explorer
  provideFileDecoration(
    uri: vscode.Uri,
  ): vscode.ProviderResult<vscode.FileDecoration> {
    // Only process "file" schemes (ignore settings, outputs, etc.)
    if (uri.scheme !== "file") {
      return;
    }

    const config = vscode.workspace.getConfiguration("vsLineCounter");
    if (!config.get<boolean>("enable", true)) {
      return;
    }

    // Check ignore patterns
    const ignorePatterns = config.get<string[]>("ignorePatterns", []);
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

      const badgeColor = config.get<string>("badgeColor", "charts.blue");

      return {
        badge: badgeText,
        tooltip: `${lines} lines`,
        color: new vscode.ThemeColor(badgeColor), // Choose your color
        propagate: false, // Don't apply this to folders
      };
    } catch (error) {
      // If we can't read the file (e.g. permission error), do nothing
      return;
    }
  }

  // Helper to make big numbers look nice in the tiny badge (Max 2 chars allowed by VS Code)
  private formatCount(count: number): string {
      if (count < 100) {
        return Math.floor(count).toString();
      }
      if (count < 1000) {
        const hundreds = Math.min(Math.round(count / 100), 9);
        return hundreds + "c";
      }
      if (count < 10000) {
        const thousands = Math.min(Math.round(count / 1000), 9);
        return thousands + "k";
      }
      return "+k";
    }
}

export function deactivate() {}
