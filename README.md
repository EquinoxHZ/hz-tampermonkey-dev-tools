# HZ 开发工具集

一个 Tampermonkey 油猴脚本，为前端开发者提供页面调试辅助小工具。适用于任意网页，无需切换开发者工具即可快速查看元素信息、解除文本复制限制。

## 功能

### 元素高亮 / DOM 检查器

悬停任意元素，实时展示：

- 元素标签、ID、class 名
- 元素尺寸（宽 × 高）与视口坐标（X / Y）
- 盒模型可视化叠加层（margin / border / padding / content 分色渲染）
- 基础字体信息（字体族、字号）
- 按 `Shift` 切换详情模式，展示字重、行高、颜色、背景、边框、圆角、阴影、透明度、光标、定位、display、z-index
- 按 `Esc` 退出高亮模式

### 文本选择 & 复制

强制解除页面对文本选中的限制（`user-select: none`、`pointer-events: none` 等），并在选中文字后自动弹出**复制**按钮，一键将内容写入剪贴板。

## 安装

1. 安装浏览器扩展 [Tampermonkey](https://www.tampermonkey.net/)
2. 打开 Tampermonkey 控制面板 → 新建脚本
3. 将 `script.js` 的完整内容粘贴进去，保存即可

## 使用

安装后，**任意网页**右上角会出现一个蓝紫色圆形按钮（3 秒无操作后自动收起）。

| 操作 | 说明 |
|------|------|
| 单击圆形按钮 | 展开 / 收起工具菜单 |
| 点击「开启元素高亮」 | 进入 DOM 检查模式 |
| `Shift` | 切换基础 / 详情信息面板 |
| `Esc` | 退出元素高亮模式 |
| 点击「开启文本选择」 | 解除页面复制限制，选中文字后出现复制按钮 |

## 技术栈

- [jQuery 3.6.0](https://jquery.com/)
- [Vue 2.6.14](https://v2.vuejs.org/)（通过 CDN 引入）
- 原生 CSS 动画 & `requestAnimationFrame` 节流

## 兼容性

`@include *://*`，理论上适配所有网页。部分 CSP 严格的页面可能无法注入样式或访问剪贴板 API，复制功能会自动回退到 `document.execCommand('copy')`。

## 作者

**EquinoxHZ** — [hzyume.com](http://hzyume.com/)

## License

MIT
