# 安安游戏大厅

孩子 iPad 桌面只放这一个图标：点进大厅选游戏，同学名单、课本、主角资产、换装选择、小花花、安安币钱包都在大厅里维护一份，所有游戏共用，不用每个游戏重复录入。

- 固定链接：https://yy134040.github.io/anan-game-hub/
- 用法：iPad Safari 打开链接 → 分享 → 添加到主屏幕；之后点桌面图标全屏进大厅，联网打开一次后断网也能进（离线缓存）。
- 游戏区已挂第一个大厅框架游戏《安安星际防线》（V1.9.5 起，卡片点进 https://yy134040.github.io/anan-star-defense/ ），其余为空位，以后新游戏同样挂进来（同域名跳转，带 `?from=hub`）；存档与名单都在本机浏览器存储里，更新大厅不会丢。大厅内置答题赚钱（答对一题 3 安安币）、刮刮乐、等级/成就、收藏图鉴、班级排行榜、大狗养成进化（幼犬→守护犬）、家长现实奖励兑换。家长设置全部游戏通用一份：爸爸大厅家长中心「开关设置」的通用设置（科目锁定/单次时长/答题间隔/每日安安币上限/今日可玩/休息提醒）对所有游戏生效，各游戏设置（星际防线/传奇的货币·皮肤·物品开关与价格）、各游戏进度重置和存档备份导出/导入也在那里。

## 共用数据（本机 localStorage，同域名游戏直接读）

| 键 | 内容 |
| --- | --- |
| `anan.shared.roster.v1` | 同学名单（家长设置导入 JSON/粘贴，只存本机，不上传、不进游戏文件） |
| `anan.shared.outfit.v1` | 安安选的服装 id（兼容旧游戏，进游戏就是选的服装） |
| `anan.shared.players.v1` | 玩家切换（安安/爸爸当前玩家 + 两人各自选的服装） |
| `anan.shared.flowers.v2` | 荣誉小花花数量 0–50（家长控制调节，默认 15） |
| `anan.shared.assets.v1` | 导入的主角资产包 manifest（无记录时用大厅自带资产包） |
| `anan.shared.parent.v1` | 家长密码加盐哈希（明文不保存）+ 通用设置 `{subject, playMinutes, quizCooldownMin, dailyCoinCap, canPlay, restTime, resetTokens:{stardefense, legend}}`，所有游戏只读这一份 |
| `anan.shared.wallet.v1` | 安安币钱包（余额+流水；答题赚、刮刮乐中奖得，只能买高级货，不兑换普通货币） |
| `anan.shared.questionbank.v1` | 题库（家长导入的 JSON 原文，只存本机；换课本换导入文件，不改大厅） |
| `anan.shared.quiz.v1` | 答题状态（等级经验/成就/错题本/学科统计/刮刮乐开关、每日可刮张数与今日张数） |
| `anan.shared.dog.v1` | 大狗养成（进化阶段 1幼犬→4守护犬/亲密度/已解锁形态） |
| `anan.shared.rewards.v1` | 家长现实奖励（奖励列表/兑换核销记录） |
| `anan.shared.playtime.v1` | 旧时长提醒设置（V1.11.0 起只读迁移到 parent 通用设置 playMinutes） |
| `anan.shared.rank.v1` | 班级排行榜开关 |
| `anan.shared.gamecfg.stardefense.v1` | 旧星际防线控制键（V1.11.0 起科目迁到 parent 通用设置；重置时只写 `{resetToken}` 兼容旧版游戏清进度） |
| `anan.shared.game.star.v1` | 星际防线各游戏设置（V1.12.0 起，家长中心开关设置）：`{shopEnabled, priceMul:0.5\|1\|2, rewardMul:1\|2, cats:{tower,core,dog,field}, spendCap:0\|60\|120\|200}`，商店开关/皮肤价格档/答题安安币奖励倍数/分类上架/每日消费上限（0=不限），游戏端只读 |
| `anan.shared.game.legend.v1` | 安安传奇各游戏设置（V1.12.0 起，家长中心开关设置；按传奇 V1.7.4 schema）：`{mallEnabled, mallPriceMul:0.5\|1\|2, prices:{"bundle:tianzun":240\|480\|960, "bundle:longteng":480\|960\|1920}, hidden:[下架商品id], exchangeEnabled, spendCap:0\|60\|120\|200}`，商城开关（关=整页关闭）/商城价格倍率（`prices` 绝对价优先）/天尊·龙腾整套价/皮肤 `dog`·`wing`·`skill` 上架（不在 `hidden`=上架）/安安币兑换（关=只能看不能买）/每日消费上限（0=不限，传奇暂未接入先存好）；旧字段 `shopEnabled/tianzunPrice/longtengPrice/skinsEnabled/coinExchange` 迁移后删除，未知字段（含 `listed`）合并保留 |

课本内容：题库由家长在设置里导入（和同学名单一样，只存本机），大厅不内嵌题目；换学期/换课本导入新题库文件即可，不用更新大厅。当前题库文件为三年级上册语数英 1252 题（语文统编/人教、数学北师大、英语 PEP），导入一次长期使用。

题库 JSON 标准格式：

```json
{"name":"三年级上册","version":"2026.1","questions":[
  {"subject":"语文","difficulty":"简单","question":"题干",
   "options":["选项A","选项B","选项C","选项D"],"answer":0,"explain":"解析（可选）"}]}
```

- `subject` 只能是 `语文` / `数学` / `英语`；`difficulty` 填 `简单` / `中等` / `高级`（保留字段；大厅答题不分难度，答对一题统一 3 安安币、2 经验）。
- `answer` 是正确选项下标，从 0 开始；`explain` 可选。
- 可选字段：`type`（题型名）、`passage`（阅读材料，可含简单 HTML/SVG）。
- 题型含听写/听音/听力或题干以「听一听」开头的题，答题时自动跳过（大厅无音频）。
- 导入时校验格式并统计各科各难度题数；格式不对的题会跳过并报告数量。

## 主角资产包调用

安安、爸爸（墨镜短发，成年单独 8 套服装在 `dad-outfits/`，走路帧 `dad-walk-*` 为特种指挥官成年版）和守护大狗的动作图、8 套服装在 `assets/character/`，清单 `assets/character/manifest.json`。

- 在线游戏（同域名）：启动时 fetch `/anan-game-hub/assets/character/manifest.json`，按动作名/服装 id 取图；服装 id 读 `anan.shared.outfit.v1`，读不到默认 `neon`（蓝紫战术）。资产更新一处，所有游戏同步。
- 离线单文件游戏：构建时从资产包拷入所需图片内嵌，同样按 id 切换。
- 约定：所有动作以基础站立（双手垂放）为默认起点，特殊动作触发才出现、播完回站立；图片脚底锚点见 manifest 的 `anchor`。
- 详细说明见 `assets/character/README.md`。

## 更新

改大厅后重新生成发布包并推送本仓库，固定链接不变；孩子端联网打开大厅，在爸爸大厅家长设置点「检查更新（大厅+游戏）」会连挂载游戏一起查并逐项显示结果，或下次打开自动拿到新版，名单/存档/服装选择都不丢。离线缓存只清大厅自己的 `anan-hub-` 前缀，不动其他游戏的缓存；游戏更新由游戏自己的离线缓存激活时清它自己的前缀。
