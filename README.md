# 偷月猫 · 今夜不卖月饼

[进月饼铺](https://xiangnuans.github.io/mooncat/bakery.html?v=010rc1) · [看两种结局](https://github.com/xiangnuans/mooncat/releases/download/v0.10.0-rc.1/bakery.mp4) · [离线版和源码](https://github.com/xiangnuans/mooncat/releases/tag/v0.10.0-rc.1) · [复现与代测 / Wio volunteers](docs/BAKERY.md)

偷一颗就走，还是再等一颗？按住藏成月饼，看到「快松手」就跑。手松晚了，黑芝麻猫也要出炉。

[![黑芝麻猫盯上了案板上的蛋黄](bakery/screen.jpg)](https://xiangnuans.github.io/mooncat/bakery.html?v=010rc1)

本关使用 OpenAI 生成的场景和角色图。录像为浏览器操作，Wio 输入已做模拟测试，尚待实体板验证。

## 姑苏三夜

手心一暗，天上的月亮落在了屋檐上。喂饱一只猫以后，你还舍得把月亮还给整座城吗？

[开始姑苏三夜](https://xiangnuans.github.io/mooncat/?v=09rc1) · [Wio 掌心灯](https://xiangnuans.github.io/mooncat/?v=09rc1#palm) · [约 20 秒的镜河](https://xiangnuans.github.io/mooncat/?v=09rc1#river-314) · [离线试玩](https://github.com/xiangnuans/mooncat/releases/download/v0.9.0-rc.1/mooncat.html) · [完整源码 ZIP](https://github.com/xiangnuans/mooncat/archive/refs/tags/v0.9.0-rc.1.zip) · [实机代测 / Test on Wio Terminal](docs/TEST.md) · [复现实验](docs/QA.md)

## [一猫两岸 · 掌机预演](https://xiangnuans.github.io/mooncat/?v=09rc1#pocket)

小猫在桥上往左走，河里的影子却往右。见光让桥上的猫接金鱼，遮光唤醒倒影接青鱼。六尾不漏，桥头纸鹤齐飞。打完换一条水路，共四条。手机按住画面上半边控制猫，下半边唤醒影子，左右三格对应手腕方向。键盘左右键倾斜，空格遮光。

![一猫两岸的桥、猫与倒影](pocket.jpg)

[Wio 单文件独立关卡 / Standalone Wio playtest](docs/POCKET.md) · [浏览器演示](https://github.com/xiangnuans/mooncat/releases/download/v0.9.0-rc.1/mooncat-09.mp4) · [上一版 0.8](https://github.com/xiangnuans/mooncat/releases/tag/v0.8.0-rc.1)

新关卡只做过主机模拟和网页测试，开发板测试仍在招募中。原来的三夜故事、掌心灯和萤火来信仍然使用浏览器和可选 MC1 控制器。

![第二夜，两次金色提竿后，鱼群飞出倒影。](flight.jpg)

**v0.9.0-rc.1 · 寻找 Wio Terminal 持板人。** 三夜故事在电脑浏览器里运行。开发板采集光线和倾斜，手掌一盖一放，就能让屏幕里的月亮随之升降。无需外接传感器。当前通过浏览器、合成手势与模拟串口验证，尚未取得真实硬件回传。

## [萤火来信 · 画一笔，放猫追星](https://xiangnuans.github.io/mooncat/?v=09rc1#ink)

![猫追过星路，纸鹤捎走你的信](starlight.jpg)

手指或鼠标按住画一笔，穿过三颗星。试着先去找锦鲤，再让月兔送信。点「寄出星路」，复制链接给朋友。对方轻点拆信才能看见你画了什么。链接只编码这一笔的坐标，最多 192 个点。请别画签名等私人信息。

Wio 专属画法藏在三盏掌心灯之后。开局先右倾，手掌靠近感光处，笔尖就往水边走。电脑画线无法解锁掌心灯或生成串口记录。已有 CircuitPython 的闲置板可试[单文件路径 / No firmware change](docs/CIRCUITPY.md)，板载猫眼反馈仍待实测。

## 第一次玩，试着跟猫的眼睛走

第一夜，按住画面让月亮滚向纸鹤。它刚展翅就松手，留心月亮里跑出来的小东西。等巡灯走开，再把月亮送到猫面前。

第二夜，按住金环划船。等白线进入金色区域就松手提竿。第三夜，在铃印上蓄力，等落点安全再向右跃过守灯猫。每一夜都有一个奇遇印，收齐后看完结局，还能在月帖上留住这段经历。奇遇印和铃铛各自收集，送铃借路不消耗奇遇印。

## 掌心灯 · 把手停在明暗之间

接上已校准的 Wio Terminal，点[掌心灯](https://xiangnuans.github.io/mooncat/?v=09rc1#palm)。先让光感看看天空，再完全盖住。慢慢移动手掌，看看萤火如何随阴影改变高度。左倾、右倾、放平各接一盏灯。它停在金圈后，放平并移开手，把灯送上天。用旧版 MC1 固件即可。未接板时只显示示意动画，不计成绩。

[三夜、掌心灯与萤火来信演示 · 模拟操作](https://github.com/xiangnuans/mooncat/releases/download/v0.8.0-rc.1/mooncat-08.mp4) · [0.7](https://github.com/xiangnuans/mooncat/releases/tag/v0.7.0-rc.1) · [0.6](https://github.com/xiangnuans/mooncat/releases/tag/v0.6.0-rc.1)

## 偷到第十二枚月亮，河底会有什么来接你？

[进入 314 号河道](https://xiangnuans.github.io/mooncat/?v=09rc1#river-314)，按住画面或空格，黑猫跳上锦鲤。松手，纸鹤接你回天上。金月在水下就潜下去，在天上就飞上来。遇到青月，先别换边。等「现在松手」或「现在潜水」亮起时穿过水面，分数翻倍。

共 15 枚月亮，越往后越快。第 12 枚和全收集有不同收尾。按 P 暂停，R 重开，Esc 回到原来的故事。切到别的标签页，正在进行的手动游戏会暂停。开发板接通并校准后，遮光下潜，见光飞起，保持水平即可。

电脑上保存每条河道的最高分猫影。结算时点「寄出猫影」，把链接发给朋友，双方无需同时在线。链接只携带河道编号和每次按放的时机。对方打开时在本地重新演算分数。想换路线，回到三夜，设好三位挑战码再点「镜河追月」。

[查看上一版 0.5](https://github.com/xiangnuans/mooncat/releases/tag/v0.5.0-rc.1) · [浏览器演示](https://github.com/xiangnuans/mooncat/releases/download/v0.6.0-rc.1/mooncat-06.mp4)

## 两个人能把一轮月亮抛多高？

![双猫接月，等对岸的光环变金](relay.jpg)

点「双猫接月」，左边守朱砂猫，右边守青瓷猫。左手按 A 再松开，月亮飞过石桥。右边等猫爪的光环变金，按住 L 接住它，松开就能回抛。短按走低弧，长按给伙伴多留一点反应时间。月亮掉下去，会有锦鲤把它顶回来。五盏灯全亮后，保存一张画着出手轨迹的月帖。

一个人可以只用空格或「单人 · 接抛」。用开发板时，向接球的一侧倾斜并遮光，移开手再换边。想回到故事，按 Esc 或「返回三夜」。按 R 仅重开当前模式。

## 先玩一局

试试用一根手指。按住画面让月亮滚到纸鹤旁，松手，等青色提示出现再按。第二夜按住水面的金环，白线进了金区就松手。第三夜按住前方，等抛物线变金再松手。带铃被发现时，你可以保住铃铛重来，也可以送出一枚旧铃越过眼前的灯。代价是这一趟不能再集齐三铃。

直接打开 [mooncat.html](mooncat.html)，离线可用，不需要安装依赖。按「看一遍」演示三夜，按一次方向或遮光即可退出演示重新开始。演示不入榜。用空格遮光，方向键左右倾斜，触屏可同时按两个键。R 从头重来，声音可手动打开。

1. **姑苏屋脊**。按住空格和右键，让月亮滚到纸鹤上。鹤飞起后松开空格，让月亮躲回天上。巡夜灯过了再按住空格往右滚。第一次玩不妨先向左探一探。
2. **锦鲤渡月**。看船和反向漂移的月影，驶入金环。按住空格，白线进入青色区域就松手，金色区域更好。捞起三次，最后一个目标会漂移。太早或太晚会计一次失手，已经捞起的月影会保留。
3. **守灯之森**。前两盏灯闭眼时可以走过，也能用影跃。按住空格蓄力，保持方向键，等弧线变金后只松开空格。最后一盏守灯猫不会闭眼，必须跃过。看准落点，红色落点表示有风险。
4. **三种结局**。抵达林子尽头后松开所有按键，等守灯猫闭眼，再用左、右做选择。三铃集齐时可以单独遮光。演示会展示第三种结局，想自己探索可以先玩。

三位挑战码会改变巡灯相位、纸鹤位置、收线时机、月影和铃印位置。两人轮流使用同一码，先比铃数，再比失手次数和有效操作时间。仅在本机浏览器记录同码最佳成绩。结局后可以选一夜补铃，补铃不覆盖完整挑战纪录。失败重来保留已取得的铃铛。离开浏览器或从头开局不保留本轮进度。

## 双人追影

选好挑战码，点「双人追影」。朱砂猫先跑，结束后交棒。青瓷猫会在同一夜遇见上一位玩家的红猫影，追着它走，或者折返取铃。先比铃，再比失手和有效操作时间。结算可下载月帖。重跑只覆盖本棒，退出双人赛会清空本场数据。影迹按每夜有效用时记录，最长四分钟，超出部分仍正常计分。

![第二夜桥下捞月](canal.png)
![第三夜影跃](forest.png)

## 复现与改造

- 免构建试玩。下载单文件后用浏览器打开。硬件方式按[接线、烧录与校准教程](docs/TEST.md)运行。
- Node.js 22 或更高版本和 POSIX shell 下运行 `sh build.sh`，从源码重建单文件并跑场景测试。游戏运行时不依赖 npm。
- 接月规则和河街画面分别在 relay.js、lanterns.js。三夜规则在 engine.js，追影和月帖在 contest.js，场景在 art.js 与 stage.js，输入、音效和串口在 play.js，固件在 controller。
- [项目介绍与贡献说明](docs/PROJECT.md) · [开源许可](LICENSE)。本仓库原创代码、程序绘图、随附截图及文档使用 MIT 许可。PlatformIO、Arduino 工具链、LIS3DHTR 库及测试浏览器需另行取得，遵循各自的许可。

## English

Mooncat is a three-night pixel game about feeding a moon to a cat. Open mooncat.html locally. Hold Space and Right, release Space as the paper crane catches the moon, then cover again once the lantern passes left. Press R to retry. Two players can take turns using the same controller in 双人追影. Looking for a volunteer to verify the light and tilt controls on a real Wio Terminal. [Instructions in English](docs/TEST.md#english-quick-test).

Select 双猫接月 for the two-cat relay. Hold A and release to throw. Wait for the gold ring, then hold L and release to send it back. Long holds buy your partner time. Space works for both cats. [Previous build / 保留 0.4](https://github.com/xiangnuans/mooncat/releases/tag/v0.4.0-rc.1).

[Mirror River](https://xiangnuans.github.io/mooncat/?v=09rc1#river-314) · Hold to dive and release to fly. Match gold moons by height. Switch sides as the cyan moon meets the cat. Share a replay link to race a friend on the same river. Only the route number and input timing are encoded.

[Wio only · Lantern Hand](https://xiangnuans.github.io/mooncat/?v=09rc1#palm). Use the distance between your palm and the light sensor to balance a firefly. Tilt left, right, then level. Uncover and return to level each time the firefly locks. Without a serial stream this is a preview only.
