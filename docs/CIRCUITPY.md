# Wio Terminal · CircuitPython 快速代测

仅供已经运行 [Wio Terminal 官方 CircuitPython](https://circuitpython.org/board/seeeduino_wio_terminal/) 的闲置板。**这条路径未经真机验证**。不需要 PlatformIO，不替换固件。已有 Arduino MC1 可沿用，直接按[原步骤](TEST.md)连接。无需为测试换固件。

1. 只用有权限、已完整备份且能恢复的板。先检查 [Python 源码](../controller/circuitpython/mooncat_wio.py)。仅适用于标准 USB 串口和干净的 CIRCUITPY 盘。已有 code、main、boot 脚本或正在使用传感器的程序，请跳过，不要覆盖。
2. 将[单文件](https://github.com/xiangnuans/mooncat/releases/download/v0.9.0-rc.1/mooncat_wio.py)在电脑上命名为 `code.py`，确认没有重名再复制到 CIRCUITPY 根目录。等写入完成，板子会重载。关闭串口监视器。桌面 Chrome 打开[掌心灯](https://xiangnuans.github.io/mooncat/?v=09rc1#palm)，点「连接 Wio Terminal」并选择板子。
3. 平放见光按 B，遮住背面光感并右倾按 C，然后放平。支持的屏幕上猫的眼睛随倾斜转向，盖住时眯眼，底部光标落在青色区代表大致半遮光。网页会再做一次明暗采样，按画面提示操作。想请你告诉我们，**左倾半遮光时金圈能否蓄满？** 回正、移开手可放灯。只试一盏就够了。
4. 可选。三盏齐明后点「萤火来信」，右倾让萤火前进，移动手掌调高度，停在水平可上下画。点「放猫追星」。不用寄出链接。
5. 断开网页连接，只移除刚添加的 `code.py`，等待写入完成，安全弹出后重启。若设备不适合测试，直接跳过。反馈可写在[原帖](https://github.com/xiangnuans/mooncat/issues/1)，请省略账号、序列号和联系方式。

## English

**Experimental, host tests only.** For a spare Wio Terminal already running stock CircuitPython with the default USB serial console. No flashing or external packages. Only use your own or an authorized, backed-up and restorable board. Skip if boot, code or main scripts exist or another application is running. Never overwrite files.

1. Review the [source](../controller/circuitpython/mooncat_wio.py). On your computer rename [this file](https://github.com/xiangnuans/mooncat/releases/download/v0.9.0-rc.1/mooncat_wio.py) to `code.py`. Copy to the clean CIRCUITPY root. Let it reload. Close serial monitors.
2. In desktop Chrome open [Lantern Hand](https://xiangnuans.github.io/mooncat/?v=09rc1#palm). Click 连接 Wio Terminal. Press B while level and lit. Cover the rear light sensor, tilt right and press C. The on-board eyes should turn with tilt and squint under shade on compatible displays.
3. Hold level in the light and then fully cover for a second each. Tilt left and vary palm height to keep the firefly in the gold ring. Level and uncover to release. **Does half shade fill the ring?** One line of [feedback](https://github.com/xiangnuans/mooncat/issues/1) is enough. No identifiers or video needed.
4. Disconnect in the browser, remove only the test code.py, allow writes to finish, safely eject and restart.

[Board pins](https://github.com/adafruit/circuitpython/blob/main/ports/atmel-samd/boards/seeeduino_wio_terminal/pins.c) · [Arduino names](https://github.com/Seeed-Studio/ArduinoCore-samd/blob/master/variants/wio_terminal/variant.h). The script configures the on-board accelerometer and reads light and buttons. It emits MC1 text via USB and does not access the network or save data.
