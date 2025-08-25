import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs-extra";

// 你想要复制的文件列表（相对路径）
const filesToCopy = [
  "main.js",
  "manifest.json",
  "package.json"
];

export function activate(context: vscode.ExtensionContext) {
  let disposable = vscode.commands.registerCommand(
    "extension.deployObsidianPlugin",
    async () => {
      const folders = vscode.workspace.workspaceFolders;
      if (!folders) {
        vscode.window.showErrorMessage("请先打开一个文件夹！");
        return;
      }

      const workspacePath = folders[0].uri.fsPath;
      const projectName = path.basename(workspacePath);

      // 从配置读取
      const config = vscode.workspace.getConfiguration("deployObsidianPlugin");
      let targetRoot: string = config.get<string>("deployPath", "")

      if (!targetRoot) {
        targetRoot = await vscode.window.showInputBox({
          prompt: "请输入目标路径（绝对路径）",
          placeHolder: ""
        }) || "";
      }

      if (!targetRoot) {
        vscode.window.showErrorMessage("未设置目标路径！");
        return;
      }

      const targetDir = path.join(targetRoot, projectName);

      try {
        for (const file of filesToCopy) {
          const src = path.join(workspacePath, file);
          const dest = path.join(targetDir, path.basename(file));
          await fs.copy(src, dest, { overwrite: true });
        }
        
        vscode.window.showInformationMessage(`已成功部署到: ${targetDir}`);
      } catch (err: any) {
        vscode.window.showErrorMessage(`复制失败: ${err.message}`);
      }
    }
  );

  context.subscriptions.push(disposable);
}

export function deactivate() { }
