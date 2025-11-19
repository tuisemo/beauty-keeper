# 美妆保鲜柜 (BeautyKeeper)

一款基于纯前端架构（React + Vite + IndexedDB + Tailwind）的本地优先（Local-First）美妆管理工具。支持 PWA 和安卓 APP 打包。

## 功能特性

*   **隐私安全**：数据完全存储在本地浏览器/手机中。
*   **智能排序**：根据保质期自动排序，红黄绿三色预警。
*   **拍照压缩**：自动压缩上传的图片，节省存储空间。
*   **离线可用**：支持 PWA，断网也能用。
*   **数据备份**：支持 JSON 格式导出和导入。

## 开发指南

### 安装依赖

使用 pnpm 管理依赖：

```bash
pnpm install
```

### 本地开发

```bash
pnpm dev
```

### 构建 Web 版

```bash
pnpm build
```

---

## 构建安卓 APP (APK)

### 方式 A: 使用 GitHub Actions (云端构建 + Appknox 安全扫描)

我们集成了 **Appknox** 进行自动化安全扫描。

1.  **获取 Token**: 登录 [Appknox](https://www.appknox.com/) 获取你的 Access Token。
2.  **配置 GitHub Secrets**:
    *   进入 GitHub 仓库 -> Settings -> Secrets and variables -> Actions。
    *   点击 "New repository secret"。
    *   Name: `APPKNOX_ACCESS_TOKEN`
    *   Value: 你的 Token。
3.  **推送代码**: 将代码 Push 到 `main` 或 `master` 分支。
4.  **查看结果**:
    *   在 Actions 页面查看构建进度。
    *   构建成功后，Appknox 会自动开始扫描漏洞。
    *   在 Artifacts 区域下载 `beauty-keeper-apk`。

### 方式 B: 本地构建 (需要 Android Studio)

如果你本地配置了 Java 和 Android SDK 环境：

```bash
pnpm run build:android
```

构建产物位于: `android/app/build/outputs/apk/debug/app-debug.apk`
