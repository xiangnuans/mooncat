# 复现实验 · 0.4.0-rc.1

在仓库根目录执行。浏览器实测环境为 macOS、Chrome 和 Node.js 25.6.1，设备输入为合成数据。测试浏览器必须安装在本机。

```sh
sh build.sh
c++ -std=c++14 controller/test.cpp -o /tmp/mooncat-hand && /tmp/mooncat-hand
npm install --no-save --package-lock=false --ignore-scripts playwright-core@1.60.0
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
| serial.cjs | 模拟分片串口，未回正不抢输入，数据中断后清空，导出统计并断开 |

浏览器流程使用自动化输入。双人测试在当前目录生成 test- 开头的图片。引擎测试按每秒 60 步计算，统计的是游戏内的操作窗口，不能用于推断硬件端到端延迟或真人通关率。

## 待实机复核

固件每 20 毫秒尝试上报一行。格式为 MC1、状态、遮光、方向、光值，以逗号分隔。状态 0 待校准，1 正常，2 光差不足可用 A，3 加速度计不可用。保持中立后操作。

点击「导出输入记录」生成本地 JSON。frames 为合法帧，invalid 为格式异常，gaps 为输入超时次数，range 为光值区间。transitions 最多保留 600 项，依次为帧号、状态、遮光、方向、光值。play 最多 150 项，依次为帧号、挑战码、关卡、阶段、失手、铃数、捞月数、纸鹤触发。mixedInput 标记连接期检测到的演示或其他操作。文件不会自动上传。

请记录普通光照、暗室及明亮环境下的误触。新手另记首次成功送月耗时、第一次卡住的位置和是否主动再玩。当前尚无真人与实机统计。
