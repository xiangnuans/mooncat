# 今夜不卖月饼

[在浏览器里玩](https://xiangnuans.github.io/mooncat/bakery.html?v=010rc1) · [25 秒录像](https://github.com/xiangnuans/mooncat/releases/download/v0.10.0-rc.1/bakery.mp4) · [离线版](https://github.com/xiangnuans/mooncat/releases/download/v0.10.0-rc.1/bakery.html)

点冒出金色蛋黄的月饼。趁掌柜没转身，黑芝麻猫还来得及再偷一颗。等得越久，留给你藏身的时间越短。

- **偷吃**　点月饼，或用 ← ↓ → 分别选左、中、右。想拿双黄，等「双黄到手」再藏。
- **藏好**　按住画面、右下按钮或空格。听到动静也别急着跑，等擀面杖过去、出现松手提示再放开。露馅要重试这一口。一直不松会出炉一只猫黄酥。
- **再来**　连偷三口过关，试试拿满六黄。P 暂停，R 重新开张。

## 用 Wio Terminal 试一口

这是电脑运行的独立网页关卡，搭配 MC1 串口控制器。开发板单机版《一猫两岸》保持原样。请先读[固件与校准说明](TEST.md)，刷写会覆盖原程序。已有 MC1 可以直接在桌面 Chrome 里点「接 Wio」。仅选自己的开发板。

1. 校准完成后平放见光。向左或右倾选两侧，放平选中间。遮一下光再放开，松手时的方向决定偷哪一颗。
2. 再次遮光藏好，等「快松手」再移开手。请告诉我们选中了哪一颗、有没有误触、松开后能否逃脱。
3. [反馈到原帖](https://github.com/xiangnuans/mooncat/issues/1)。无需提供联系方式、序列号或桌面全景。

**Wio volunteers** — If you already have the MC1 firmware, open the game in desktop Chrome and click 接 Wio. Start level in light. Tilt toward the glowing yolk, cover briefly and uncover to steal. Cover again to hide. Uncover when the rolling pin clears the cat. Please report any missed or unintended input on issue #1. Browser checks use simulated data. Physical testing is still pending.

## 复现

在源码根目录用 Node.js 运行 `node bakery/build.cjs`，打开生成的 `bakery.html`。构建无需下载依赖。要同时复现旧版，运行 `sh build.sh`。测试需安装 Chrome 和 `playwright-core@1.60.0`，在根目录执行 `node tests/bakery.cjs`。脚本用手机尺寸的 Chrome 模拟触控，再输入模拟的 MC1 数据。录像来自浏览器键盘操作。

OpenAI 图像生成工具用于案板场景和四个角色姿势。游戏在运行时绘制蛋黄、碎屑、擀面杖和提示，根据操作切换动作。OpenAI Codex 辅助开发、测试与整理文档。
