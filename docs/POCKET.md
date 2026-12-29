# 一猫两岸 · Wio Terminal 独立试玩

[English](#english) · [先看网页预演](https://xiangnuans.github.io/mooncat/?v=09rc1#pocket) · [反馈](https://github.com/xiangnuans/mooncat/issues/1)

**独立关卡，尚待实机验证。** 只用 Wio 自带屏幕、背面光感、倾斜传感器和按键。程序不需要浏览器、串口连接、网络、外接传感器或另装库。需要持续供电。网页模拟本关，不连接开发板。想用板子控制网页上的三夜故事，请看 [MC1 方案](TEST.md)。

仅适用于已经运行[对应版本 CircuitPython](https://circuitpython.org/board/seeeduino_wio_terminal/)、有权操作、完整备份且能恢复的闲置板。已有 boot、main、code 脚本请跳过，不覆盖任何文件，无需为本测试换固件。

1. 先看[源码](../controller/circuitpython/two_shores.py)，下载 [two_shores.py](https://github.com/xiangnuans/mooncat/releases/download/v0.9.0-rc.1/two_shores.py)，在电脑上改名为 `code.py`。确认无重名后复制到空闲 CIRCUITPY 盘根目录，等待写入完成和自动重载。
2. 看到 B 和太阳时，平放见光按 B。看到 C 和月牙，盖住背面光感，右倾按 C。松键、放平、移开手。提示不变则加大明暗反差和右倾角度再试。红叉代表加速度计读数不可用，按 B 重新开始校准。
3. 先左倾见光接左上方金鱼，再右倾遮光接左下方青鱼。水中倒影方向相反。中线太阳代表见光，月牙代表遮光，箭头是手腕方向，横线是放平。停稳接住，底部白线耗尽仅重试当前鱼。
4. 六尾齐了按 A 换水路。四条水路循环。全接不漏会有纸鹤，漏过则点亮河灯。测试后只移除自己加的 code.py，等待写入结束，安全弹出再重启。

**只试两尾就够。** 请说明实机或模拟、能否启动、左右方向、第二尾能否接住、哪里卡住。无需提供账号、序列号、私人信息或录像。

## English

**Experimental standalone level, not yet confirmed on hardware.** Only for an authorized, backed-up, restorable spare Wio already running [CircuitPython](https://circuitpython.org/board/seeeduino_wio_terminal/). Skip if you have boot, main or code scripts, or need to reflash. Never overwrite files.

1. Review the [source](../controller/circuitpython/two_shores.py). Rename [two_shores.py](https://github.com/xiangnuans/mooncat/releases/download/v0.9.0-rc.1/two_shores.py) to `code.py` on your computer and copy to a clean CIRCUITPY root. Allow writes and auto-reload to finish. Keep USB power connected. No web page, extra libraries or serial monitor needed.
2. Press B flat in light. Cover the rear light sensor and tilt right, press C. Release, uncover and level. If C remains, try stronger contrast and tilt. A red X means no accelerometer reading.
3. Tilt left uncovered to catch the gold fish above. Then cover and tilt **right** for the cyan fish below on the left. The reflection moves the opposite way. Hold briefly. Sun = light, crescent = shade, dash = level. A after six fish changes route. B recalibrates.
4. [Report here](https://github.com/xiangnuans/mooncat/issues/1) or reply to the invitation. Can it boot and catch the first two fish? Where did it stop? No identifiers or video needed. Remove only the test code.py, allow writes to finish, eject safely and restart.
