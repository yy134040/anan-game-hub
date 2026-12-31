# 安安主角资产包（人物 + 大狗 + 换装，未来游戏直接调用）

大厅主页的安安、守护大狗抠图和服装都在这个目录，标准命名、带 manifest。
以后做新游戏**不用重新生成主角和宠物**，直接调用这里的动作图和服装，
大厅和游戏里是同一个安安、同一只大狗，带入感拉满。

## 现有资产

| 角色 | 动作 | 文件 | 尺寸 | 说明 |
|---|---|---|---|---|
| anan 安安 | idle | `anan-idle.webp`（备用 `anan-idle.png`） | 720×1440 | **基础站立、双手垂放**（蓝紫战术默认套装），所有动作的默认起点 |
| anan 安安 | point | `anan-point.webp`（备用 `anan-point.png`） | 598×1409 | 指人特殊动作（原大厅主页图） |
| dog 守护大狗 | idle | `dog-idle.webp`（备用 `dog-idle.png`） | 859×1016 | 站立威严，大厅主页同款 |

### 服装（换装系统，`outfits/`）

统一画布 720×1440、脚底锚点一致（anchor 0.5 / 0.986），切换大小位置不跳；
每套都是基础站立、双手垂放。

| id | 服装名 | 文件 |
|---|---|---|
| `neon` | 蓝紫战术（默认） | `outfits/outfit-neon.webp`（+ png） |
| `flame` | 红黑火焰 | `outfits/outfit-flame.webp`（+ png） |
| `champion` | 白金冠军 | `outfits/outfit-champion.webp`（+ png） |
| `tactical` | 墨绿特种 | `outfits/outfit-tactical.webp`（+ png） |
| `wuxia` | 青云侠客（古风） | `outfits/outfit-wuxia.webp`（+ png） |
| `jinyi` | 锦衣少年（古风） | `outfits/outfit-jinyi.webp`（+ png） |
| `mecha` | 星际机甲（科幻） | `outfits/outfit-mecha.webp`（+ png） |
| `cyber` | 赛博特工（科幻） | `outfits/outfit-cyber.webp`（+ png） |

**进游戏前在大厅换装间选好服装，进游戏就是选的那套**：选择存在
localStorage 共用键 `anan.shared.outfit.v1`（值是服装 id，如 `"flame"`）；
游戏启动时读这个键，在 manifest 的 `outfits` 里按 id 取图。
读不到或没有记录时默认 `neon`。

锚点约定：`manifest.json` 里每个动作/服装带 `anchor`（归一化坐标，脚底中心附近），
游戏里把锚点对齐角色站立点，换动作/换装不飘移。

## 动作清单（v1.4 已精简）

- 人物 anan：`idle` 基础站立 / `point` 指人 + **4方向走路循环** `anan-walk-{down,up,left,right}-{1..4}`（720×1440，锚点0.5/0.986，8fps；人物高约1120px，显示建议放大1.23倍与idle等高）
- 大狗 dog：`idle` 四足站立 + **4方向四足走路循环** `dog-walk-{down,up,left,right}-{1..4}`（1000×1000，锚点0.5/0.97，8fps；四足着地，绝不双足站立/拟人化）
- 斜方向映射：左上/左下用 `left`，右上/右下用 `right`，不单独生成斜向
- 每方向4帧：1迈左脚（狗为对角步）→2并拢过渡→3迈右脚（反侧对角步）→4并拢过渡，循环播放
- v1.3的11个站桩动作（run/jump/attack等）已于v1.4移除并存档到 `raw/poses-archive/`，不随包发布；要用时从存档找回重新登记

动作原则：**默认永远是基础站立（手放下来）**，移动时播对应方向走路循环，停下回 idle；
不要拿特殊动作当默认站姿。

补动作/服装时：以现有 idle 图为形象参考同画风生成（服装图用基础站立姿势）→
抠透明底 → 统一画布脚底对齐 → 动作按 `{角色}-{动作}.webp`、服装按
`outfits/outfit-{id}.webp`（+ png 备用）放进本目录 → 在 `manifest.json`
登记（file/w/h/anchor）→ 版本号小升。所有游戏下次联网自动拿到。

## 调用路线 A：在线游戏同域名直接调用（推荐）

游戏和大厅都在 `yy134040.github.io` 下时，运行时读大厅的 manifest，
按动作名/服装 id 拼图片地址；首次联网加载后由游戏自己的离线缓存存住，之后断网可用。
资产在大厅更新一处，所有游戏同步，不用逐个游戏改图。

```js
// 最小加载示例：AnanAssets.load('anan', 'idle') / AnanAssets.loadOutfit()
const AnanAssets = {
  manifest: null,
  async init() {
    // 家长在大厅导入过自定义资产包时，优先用那份（localStorage 共用键）
    try {
      const saved = JSON.parse(localStorage.getItem("anan.shared.assets.v1") || "null");
      if (saved && saved.manifest) { this.manifest = saved.manifest; return this.manifest; }
    } catch (e) {}
    const res = await fetch("/anan-game-hub/assets/character/manifest.json");
    this.manifest = await res.json();
    return this.manifest;
  },
  url(char, pose) {
    const m = this.manifest;
    const p = m.characters[char].poses[pose] || m.characters[char].poses.idle;
    return (m.basePath || "/anan-game-hub/assets/character/") + p.file;
  },
  async load(char, pose = "idle") {
    if (!this.manifest) await this.init();
    const img = new Image();
    img.src = this.url(char, pose);
    await img.decode();
    return img; // 锚点：this.manifest.characters[char].poses[pose].anchor
  },
  // 孩子在大厅选的服装：{ id, name, url, anchor }
  outfit() {
    const m = this.manifest;
    let id = "neon";
    try { id = localStorage.getItem("anan.shared.outfit.v1") || "neon"; } catch (e) {}
    const o = (m.outfits || []).find(x => x.id === id) || (m.outfits || [])[0];
    return o && { id: o.id, name: o.name, anchor: o.anchor,
      url: (m.basePath || "/anan-game-hub/assets/character/") + o.file };
  },
  async loadOutfit() {
    if (!this.manifest) await this.init();
    const o = this.outfit();
    const img = new Image();
    img.src = o.url;
    await img.decode();
    return img;
  }
};
// 用法：const hero = await AnanAssets.loadOutfit();      // 选的服装（基础站立）
//       const dog  = await AnanAssets.load("dog", "idle");
```

## 调用路线 B：离线单文件游戏构建时内嵌

做离线单文件游戏时，构建脚本从本目录拷入需要的动作图和**全部服装图**
转 base64 内嵌（和大厅 `tools/build_single.py` 同样做法），运行时同样读
`anan.shared.outfit.v1` 按 id 切换服装；只嵌用到的动作，控制体积。
形象与大厅一致，只是更新资产时要重新打包该游戏。

## 家长导入（大厅家长设置 → 主角资产包）

家长设置里可导入一份资产包 `manifest.json`（校验含 anan/dog 动作后存
localStorage 共用键 `anan.shared.assets.v1`），未来游戏按上面示例优先读这份；
点「恢复默认」回到大厅自带资产包。换形象/补动作/加服装不用改任何游戏代码。

## 大狗进化 4 阶段（v1.5 新增）

`dog-stage1.webp` 幼犬（可爱小奶狗）→ `dog-stage2.webp` 少年犬 →
`dog-stage3.webp` 青年犬 → `dog-idle.webp` 守护犬（完全体），全部四足、
同黑金配色蓝光眼。清单见 manifest 的 `characters.dog.stages`。
孩子当前阶段存 localStorage 共用键 `anan.shared.dog.v1` 的 `stage` 字段，
游戏按阶段取图即可，大狗跟着孩子一起长大。

## 爸爸玩家（v1.6 新增）

爸爸形象：换头合成版——身体/服装/走路帧全部共用安安的资产，只把头换成爸爸的墨镜短发头（正/侧/后脑四向对齐合成，边缘无白边）。文件：`dad-idle.webp/png`（站立）、`dad-outfits/outfit-{id}.webp/png`（8 套服装换头版，换装列表与安安共用同一逻辑）、`dad-walk-{down,up,left,right}-{1..4}.webp/png`（4 方向走路循环换头版）。合成工具见 `tools/headswap2.py`（V1.8.2 起：弧形切除保衣领肩膀+补画脖子，旧椭圆擦除版有透明缺口已弃用）。
大厅首页可切换玩家（安安/爸爸），两人各自记住选的服装，存 `anan.shared.players.v1`；`anan.shared.outfit.v1` 仍同步安安服装兼容旧游戏。答题/钱包/等级先共用，联机再分账。爸爸玩家身份与家长控制密码无关。


## V1.9 爸爸单独服装
爸爸不再调用/换头孩子服装：8 套成年版独立服装（特种指挥官、烈焰战神、白金绅士、部队长官、武林盟主、锦衣指挥使、星舰舰长、赛博局长）+ dad-idle + 4 方向 4 帧走路（默认装），同爸爸脸墨镜短发，720×1440、锚点 0.5/0.986，透明底无白边。生成图在 raw/dad-v19/，切图工具 tools/process_dad_v19.py。

## V1.9.1 爸爸服装修复
第一套特种指挥官重新生成（成年比例、手腕手指完整，dad-idle 同步）；其余 7 套再过一遍去白边/去光晕+清小孤岛（tools/process_dad_v191.py，深色底逐张检查）。家长密码改大厅内数字小键盘（纯数字至少 4 位）；旧密码含字母时保留键盘输入入口，家长设置「常用」可改数字密码，不锁人。

## V1.9.2 爸爸走路帧重做
爸爸 4 方向 4 帧走路按新第一套特种指挥官（V1.9.1 重生成版）重新生成：深蓝指挥官夹克+黑胸带+黑工装裤+蓝光护膝+黑军靴蓝光鞋底，成年比例、同一张脸墨镜短发，720×1440、锚点 0.5/0.986、透明底无白边。生成图在 raw/dad-v192/（左右首版一帧马尾、次版人物重叠均弃用，最终版人物小间距大），切图工具 tools/process_dad_v192.py。
