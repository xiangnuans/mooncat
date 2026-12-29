<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>偷月猫 · 今夜不卖月饼</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#f9e5bd;background:radial-gradient(ellipse at 48% 35%,#672f1c,#311914 66%,#1a100f);font:15px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;min-height:100svh;display:grid;place-items:center}
main{width:min(96vw,calc((100svh - 160px)*1.333),1120px);padding:12px 0}header,footer,nav{display:flex;gap:12px;align-items:center}header,footer{justify-content:space-between}header{margin-bottom:14px}
h1{font:800 clamp(24px,4vw,40px) "Songti SC",serif;margin:0;letter-spacing:.09em;color:#ffdfa0}h1 span{font-size:.42em;letter-spacing:.18em;vertical-align:middle;border-left:1px solid #f9ce8080;margin-left:16px;padding-left:16px;font-weight:500}
button,a{font:inherit;color:inherit;text-decoration:none;border:0;background:none;padding:9px 4px;cursor:pointer}button:hover,a:hover{color:white}nav{font-size:13px}
canvas{display:block;width:100%;border-radius:18px;box-shadow:0 0 0 2px #a96235,0 0 0 5px #431813,0 14px 45px #16060366;touch-action:none;cursor:pointer}
footer{margin-top:16px}#hide{background:#ddac64;color:#431c13;border-radius:19px;padding:10px 22px;touch-action:none;user-select:none;font-weight:700;-webkit-user-select:none}#hide:active{background:#ffdc90}#help{color:#e6c29b;font-size:13px}
#hardware{font-size:12px;color:#ffd390;min-height:18px;margin-top:4px}#hardware:empty{min-height:0}
@media(max-width:760px){main{width:94vw}h1 span{display:block;padding:0;margin:4px 0;border:none;font-size:13px}nav{gap:7px;font-size:12px}#help{max-width:65%;line-height:1.7}#hide{padding:10px 16px}footer{flex-wrap:wrap}canvas{border-radius:10px}}
@media(max-height:520px) and (orientation:landscape){main{width:min(96vw,126svh);padding:0}header,footer{position:fixed;top:6%;height:88%;width:17vw;flex-direction:column;justify-content:center}header{left:0}footer{right:0}nav{flex-direction:column}h1 span,#help{display:none}h1{font-size:17px}#hide{padding:9px}}
@media(max-width:600px) and (orientation:portrait){#boardview{overflow:hidden;border-radius:16px;box-shadow:0 0 0 1px #a96235}canvas{width:129%;margin-left:-14.5%}body{background:#321814}#help{font-size:14px}#hide{height:50px}header{margin-bottom:20px}footer{margin-top:20px}}
</style>
<main><header><h1>偷月猫<span>今夜不卖月饼</span></h1><nav><button id="audio">音效开</button><button id="board">接 Wio</button><button id="reset">重来</button><button id="pause">暂停</button></nav></header>
<div id="boardview"><canvas width="1448" height="1086" aria-label="点发光蛋黄，掌柜来时按住藏好"></canvas></div>
<footer><span id="help">点蛋黄偷吃。掌柜来时按住空格，或按右侧按钮。</span><button id="hide">按住藏好</button></footer><div id="hardware" role="status"></div></main>
<script>
