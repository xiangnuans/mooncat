# 复现实验 · 0.9.0-rc.1

在仓库根目录执行。浏览器实测环境为 macOS、Chrome 和 Node.js 25.6.1，设备输入为合成数据。测试浏览器必须安装在本机。

```sh
sh build.sh
c++ -std=c++14 controller/test.cpp -o /tmp/mooncat-hand && /tmp/mooncat-hand
npm install --no-save --package-lock=false --ignore-scripts playwright-core@1.60.0
node tests/hand.cjs
c++ -std=c++14 tests/lantern.cpp -o /tmp/mc-light && node tests/lantern.cjs /tmp/mc-light
node tests/mirror.cjs
node tests/river.cjs
node tests/relay.cjs
node tests/gestures.cjs
node tests/inputs.cjs
node tests/duel.cjs
node tests/serial.cjs
```

| 验证 | 预期 |
| --- | --- |
| verify.cjs | 挑战码 000 至 999 各跑三种结局，均可到达。额外检查被发现、重试、过早过晚提竿及串口非法行 |
| regression.cjs | 向右持续遮光 7 秒只被抓一次，松手回正能继续，纸鹤触发至被发现最短约 1.08 秒 |
| controller/test.cpp | 两种明暗极性与两种倾斜方向，80 次合成循环，光差不足时降级 |
| inputs.cjs | 通过键盘事件走三种结局，能重回第二夜补铃 |
| duel.cjs | 两人轮流、迹线记录、胜负排序、导出图、清空重赛，双人结果不写单人榜 |
| relay.cjs | 接月 32 种高低弧线组合，8 个早晚边界，留铃、送铃与重复扣铃保护 |
| gestures.cjs | 390px 窄屏指针输入通关，单键接月，下载月帖，恢复进度 |
| mirror.cjs | 1,000 种不同的排列和时序，逐条检查满分、持续按住、正负 5 帧偏差、回放重算及损坏链接 |
| river.cjs | 浏览器用空格跑完 15 枚月，检查暂停恢复、保存月帖、好友追影、指针操作和重开 |
| hand.cjs | 1,000 组三印完整结局，两种明暗极性、四组光差，数字按键、错向和中途重置 |
| lantern.cpp + lantern.cjs | 真实控制器输入滤波代码处理 144 条合成手势轨迹，含噪声与丢样，共 51,024 次串口解析，全部点亮三盏灯 |
| serial.cjs | 掌心灯三灯、摘要、断流以及 加测镜河遮光潜水、见光上升和诊断记录。 模拟分片串口，未回正不抢输入，数据中断后清空，导出统计并断开 |

浏览器流程使用自动化输入。双人测试在当前目录生成 test- 开头的图片。引擎测试按每秒 60 步计算，统计的是游戏内的操作窗口，不能用于推断硬件端到端延迟或真人通关率。

## 0.9 一猫两岸

`python3 -B pocket/build.py` 从 pocket/game.py、pocket/device.py 和原控制器的传感器类生成独立 two_shores.py 及网页美术数据。变更后执行 `sh build.sh`。验证步骤如下。

```sh
python3 -B tests/pocket_device.py
python3 -B tests/shores.py
node tests/shores.cjs
```

分别以替身模块驱动入口，测试四条水路的零漏和漏接路线，并与 Chrome 对比 1,765 帧的精灵和判定。Chrome 还覆盖键盘、暂停、手机视口触控、换关和返回。没有在实体板上测过内存、帧率、方向、光感范围和显示效果。20 Hz 是目标逻辑频率。

## 0.8 星路和板载反馈

运行 `node tests/ink.cjs` 检查按住画线、放飞、三颗星的顺序、拆信、跳帧、非法链接、合成光线和倾斜解锁、回到原局。运行 `python3 -B tests/hand_cp.py` 检查明暗极性、校准、按键、加速度计寄存器及 36 组屏幕绘制边界。后者在电脑上模拟，未验证 CircuitPython 板端启动、屏幕刷新、采样速率和实物方向。视频为浏览器画面及模拟输入。

## 待实机复核

固件每 20 毫秒尝试上报一行。格式为 MC1、状态、遮光、方向、光值，以逗号分隔。状态 0 待校准，1 正常，2 光差不足可用 A，3 加速度计不可用。保持中立后操作。

点击「导出输入记录」生成本地 JSON。frames 为合法帧，invalid 为格式异常，gaps 为输入超时次数，range 为光值区间。transitions 最多保留 600 项，依次为帧号、状态、遮光、方向、光值。play 最多 150 项，依次为帧号、挑战码、关卡、阶段、失手、铃数、捞月数、纸鹤触发。mixedInput 标记连接期检测到的演示或其他操作。文件不会自动上传。

请记录普通光照、暗室及明亮环境下的误触。新手另记首次成功送月耗时、第一次卡住的位置和是否主动再玩。当前尚无真人与实机统计。

## 扩展检查 · 光线和倾斜共同驱动（main 分支）

下载 main 分支后在仓库根目录运行。此项测试晚于 rc.1 的代测包加入，不改变游戏或固件。

```sh
c++ -std=c++14 tests/drive.cpp -o /tmp/mooncat-samples
node tests/feedback.cjs /tmp/mooncat-samples
```

按每秒 50 次输入和 60 步游戏更新，虚拟玩家根据当前画面状态选择手势。每个挑战码分别测试两种光线极性和两种倾斜方向。脚本将合成读数送入控制器的实际 C++ 滤波代码，逐帧核对 JavaScript 预测的遮光与方向，再统计结局。

在 macOS 上得到 4,000 局分月结局，4,678,184 帧预测与 C++ 输出一致。这里用固定幅度、理想采样和闭环引导，未模拟真实串口抖动、手抖和光线变化。把事先录好的键盘时序直接套到传感器上可能在第二夜错过收线时机，务必按场上反馈操作。

接月的 relay 数组最多 150 项。每项依次记录串口帧号、阶段、猫的方向、成功次数、漏接次数和是否高抛。模拟串口测试覆盖接月的按住与松开发射。指针测试用桌面浏览器鼠标事件，未覆盖手机实机。

硬件端仅完成编译。掌心灯测试用合成读数模拟手的移动和倾斜，无法覆盖真实传感器的安装角度、环境光闪烁和电脑的串口排队。未将模拟结果当作真人试玩或板载测试。
