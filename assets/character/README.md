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

## 动作规划（待生成，不要假装已有）

- 人物 anan：`run` 奔跑 / `jump` 跳跃 / `attack` 攻击 / `hurt` 受伤 / `victory` 胜利欢呼 / `think` 思考
  （`idle` 基础站立、`point` 指人已有）
- 大狗 dog：`roar` 咆哮 / `run` 奔跑 / `attack` 扑击 / `sleep` 睡觉 / `happy` 开心摇尾

动作原则：**默认永远是基础站立（手放下来）**，特殊动作只在触发时出现，
播完回到基础站立；不要拿特殊动作当默认站姿。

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
