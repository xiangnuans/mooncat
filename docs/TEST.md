# Wio Terminal · 第一次送月

**先选路径。** 已有 CircuitPython 的空闲板可只试[一猫两岸独立关 / English](POCKET.md)，不用串口或网页。下面是控制网页的另一种方法。

有一块闲置的 Wio Terminal 吗？想请你试试，掌心遮光能不能让屋檐上的猫吃到月亮。可以只试第一夜。只收设备表现，不用寄板或购买配件。

[English quick test](#english-quick-test) · [下载候选版](https://github.com/xiangnuans/mooncat/archive/refs/tags/v0.9.0-rc.1.zip) · [反馈入口](https://github.com/xiangnuans/mooncat/issues)

**已有 CircuitPython？** [单文件测试 / English instructions](CIRCUITPY.md) 不用更换固件。以下为 Arduino 路径。

## 备好设备

- Seeed Studio Wio Terminal 一块。使用板载光线传感器、LIS3DHTR 和 A/B/C 三键，外部接线为零。
- 支持传输数据的 USB-C 线一根。用它把板接入电脑。普通充电线不一定传数据。
- 电脑一台。准备桌面版 Chrome、Python 3 和 [PlatformIO Core](https://docs.platformio.org/en/latest/core/installation/index.html)。初次编译需要联网。游戏本身离线运行。
- 仅在自己有权限、已备份、能恢复原程序的开发板上烧录。烧录会替换板上程序。先读源码，不需要运行来源不明的二进制文件。

## 复现

解压后在含 mooncat.html 的目录打开终端。下面用同一目录启动。Windows 可把 python3 换成 py。

```sh
pio run -d controller
pio device list
```

确认只连接了目标板，再执行以下命令。若电脑有其他串口，请用 PlatformIO 的 --upload-port 选项明确指定目标，确认不清时不要烧录。

```sh
pio run -d controller -t upload
python3 -m http.server 8800 --bind 127.0.0.1
```

1. 关闭串口监视器。打开 [本地游戏](http://127.0.0.1:8800/mooncat.html)，点「连接 Wio Terminal」，选择刚刷写的板。游戏画面在电脑上，板载屏幕无需点亮。
2. 背面光感无遮挡，保持水平按 B。遮住光感，向右倾斜约 20 度并按 C，然后移开手回正。页面应显示光值和方向。校准失败就从 B 重来。
3. 选择 314，别点「看一遍」。遮光向右，当纸鹤张开翅膀时移开手。灯往左走且屋顶亮起箭头后再遮光右倾。猫能吃到月亮吗？刻意不松手试一次，确认失败后回正可以重来。
4. 用完后先导出记录，再点断开。关闭网页，在终端按 Ctrl+C 停止本地服务。每次重新连接会清空上一段记录。

| 现象 | 如何排查 |
| --- | --- |
| 没有设备 | 检查数据线、板型、USB 权限和端口是否被占用。网页按 0x2886 筛选设备。如果系统识别了其他厂商号，请记录板型和厂商号，勿公开序列号。 |
| 有光值但不动 | 保持水平无遮挡再按 B，确认 C 时倾角足够。释放并回正后才会接受输入。 |
| 光差小或反向 | 在游戏实际光照下重做校准。光差小于 30 时按 A 代替遮光，并注明按键模式。X 轴校准不成功时记录持板方向。 |
| 数据中断 | 超过 260 毫秒后清空输入，重新连接并回正。状态 3 表示加速度计未就绪。 |

## 掌心灯 · 可以只测这一项

已安装本项目 0.4 至 0.7 的 MC1 固件可以直接沿用。请先按上面的 B、C 步骤校准，电脑上打开[掌心灯](https://xiangnuans.github.io/mooncat/?v=09rc1#palm)并连接开发板。游戏画面在浏览器，板载屏幕无需点亮。

1. 板子放平见光，再按提示用手盖住背面光感。两次均保持约半秒。不要用 A 替代。
2. 向左倾，缓缓改变掌心距离，让遮光读数停在 30% 到 70%。看到「接住了」后移开手，板子回正，第一盏灯升空。
3. 再向右倾试一次，最后放平接第三盏。若光差太小，换到亮处重新按 B、C 并点「重新接光」。
4. 可以点「生成反馈」，手动复制摘要到[原帖](https://github.com/xiangnuans/mooncat/issues/1)。请另写明实机或模拟、手势是否跟手、左右是否反向。摘要不自动发送，不含地址、序列号或传感器原始记录。断流后如还在接灯，请重新标定。按 Esc 可回原局。

## 可选加测 · 双猫接月

请在连接后做一次遮光、左右倾和回正，看看四个标志是否都打勾。点「双猫接月」，回正见光。向左倾斜、遮光约一秒再移开手。月亮飞过石桥后，向右倾，等右爪圆环变金再遮光。请记录是否能低抛和高抛、有没有抬手不出月或一盖就误接。应用只检查收到的信号，不能区分 A 键与真实遮光。

## 可选加测 · 镜河追月

连接后点「镜河追月」，或先[直达 314 号河道](https://xiangnuans.github.io/mooncat/?v=09rc1#river-314)再连接。板子回正，保持见光，再用手掌盖住感光处。检查黑猫是否换乘锦鲤，移开手后纸鹤能否及时接住它。第六枚是青月，按画面提示换边。若没接到，请说明手还没动就触发、刚好触发，还是手已移开却一直没触发。仅用手掌操作时请勿同时按键或触屏。可以只回复文字。

## 如愿意帮忙录像

1–3 分钟，横屏同框拍手、板和电脑。展示光值变化、左右倾、一次失败和重试。进阶可拍捞月、影跃和换人追影。避免露出人脸、通知、账号和设备序列号。请先说明是否同意在参赛材料中展示、希望如何署名。未经许可不复用影像。

可只反馈一句遇到的困难。完整反馈请填下表。公开 issue 不要留私人联系方式。希望私下交付可先通过赛方转达。

| 实测项目 | 记录 |
| --- | --- |
| 版本、操作系统、Chrome 版本、光照 | 待填 |
| 遮光或 A 键、左、右、回正 | 每项正确数 / 尝试数，未测就标未测 |
| 首次成功送月用时、误触或卡住的位置 | 待填 |
| 拔线和重连、是否愿意再玩一次 | 待填 |
| 视频使用范围和署名意愿 | 默认不允许公开使用 |

若做扩展测试，分别在明亮、普通和偏暗环境下每种动作试 20 次，记录误触和漏触。可选的输入 JSON 仅在点击导出时保存至本机，包含传感器读数变化、连接统计及关卡事件。分享前自行检查。按 A 和手遮光会产生同一信号，日志本身不能证明是实机或遮光动作。

## English quick test

One Wio Terminal, a USB data cable and desktop Chrome are enough. Use PlatformIO Core and Python 3 with the commands above. Flashing replaces the existing sketch. Only use a board you can back up and restore. The game runs on the computer. No external wiring or display driver is needed.

Close the serial monitor, open the localhost link and click “连接 Wio Terminal”. Press B while level in ambient light. Cover the rear light sensor and tilt right about 20 degrees, press C, then uncover and level the board. Try code 314. Cover and tilt right, uncover when the crane opens its wings, then cover and tilt right again when the lantern passes left. A substitutes for shade in low contrast. Please specify if you used it. Avoid the autoplay button “看一遍”.

A short note about calibration, reversals or missed gestures is welcome on GitHub. An optional 1–3 minute hands-only clip showing both screen and board would help. Please keep identifiers out of frame and indicate whether the clip may be used in the contest, with your preferred credit. No payment, purchases or shipping required.

Optional relay test (双猫接月). Level the board uncovered. Tilt left, cover for a second, then uncover to throw. Tilt right, wait for the gold ring and cover to catch. Report any missed release, false catch or accidental reversal in [issue #1](https://github.com/xiangnuans/mooncat/issues/1). No video required.

Optional [Mirror River test](https://xiangnuans.github.io/mooncat/?v=09rc1#river-314). Connect, keep the board level and uncover it. Cover the sensor to dive, then uncover to fly. At the sixth moon, switch sides on the cue. Tell us if the transition felt early, late or responsive. Please distinguish a palm gesture from pressing the fallback button.

**Optional short Wio test.** After B/C calibration, [open Lantern Hand](https://xiangnuans.github.io/mooncat/?v=09rc1#palm). Connect, keep level, uncover fully, then cover completely for half a second each. Tilt left. Vary your palm distance until the shade meter stays in the middle (30–70%). When the firefly locks, level and uncover to release the lantern. Repeat tilted right, then level. No button substitute. “生成反馈” prepares a text summary for manual copying. No automatic upload. A note on which step worked or failed is enough.
