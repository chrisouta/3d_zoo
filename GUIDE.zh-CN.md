# 森屿动物园中文导览

[English README](README.md) · [在线游览](https://chrisouta.github.io/3d_zoo/?lang=zh) · [园区地图](https://chrisouta.github.io/3d_zoo/?lang=zh&map)

从湖心的玻璃亭走向四座桥，或者从草原的长颈鹿群开始探索。五个大区共有 21 个展区、200 种动物。每种都有简体中文、英语、日语导览，附实拍、观察提示、比例对照和资料来源。可在三维鸟瞰图选择区域，也可以沿同一张地图上的实际步道前进。

[资料与许可清单](SOURCES.md) 按文件列出作者、原作和许可。模型中有 25 件标有 CC BY-NC 4.0，复用前请核对相应条目。

## 启动

在本目录使用 Node.js 20 或更新版本执行以下命令。运行网站无需安装其他依赖。

```sh
npm start
```

打开 [本地动物园](http://127.0.0.1:4173/)。换端口可以用 `npm start -- --port 8090`。也可以用 `python3 -m http.server 4173 --directory dist`。请使用 HTTP 或 HTTPS 访问，浏览器通常会限制从本地文件地址加载模块。静态部署只需将整个 `dist` 目录放在同一个站点根目录，保留所有素材和许可文件。

| 从这里出发 | 可以观察什么 |
| --- | --- |
| [全园鸟瞰](https://chrisouta.github.io/3d_zoo/?lang=zh&aerial) | 点选大区放大，选择编号到一个具体的展区 |
| [全园地图](https://chrisouta.github.io/3d_zoo/?lang=zh&map) | 查看路线和步行距离，选择直接前往或沿路漫游 |
| [湖心导览亭](https://chrisouta.github.io/3d_zoo/?lang=zh#zone/13) | 在玻璃穹顶下选一幅展区图板，或沿桥回到栈道 |
| [微小世界](https://chrisouta.github.io/3d_zoo/?lang=zh#tour/2) | 从蛙类到叶片上的蜗牛、花上的凤蝶和蛛网上的蜘蛛 |
| [巨首切叶蚁](https://chrisouta.github.io/3d_zoo/?lang=zh#animal/ant) | 观察搬叶队列、触角、上颚和足部关节 |
| [珊瑚礁至远洋](https://chrisouta.github.io/3d_zoo/?lang=en#tour/3) | 在水下对照海龟、鳐、鲨和鲸类的游泳姿态 |
| [冰岸与森林](https://chrisouta.github.io/3d_zoo/?lang=ja#tour/4) | 观察北极熊、海象、帝企鹅和林下的小型动物 |
| [图文导览册](https://chrisouta.github.io/3d_zoo/guidebook.html?lang=zh) | 打印 65 页 A4 纵向手册。建议保留背景图形并关闭浏览器附加页眉页脚 |

通过 `?lang=zh`、`?lang=en` 或 `?lang=ja` 指定语言。可接 `#zone/1` 至 `#zone/22`、`#animal/jumping` 或 `#tour/1` 至 `#tour/6`。六条路线依次是初访森屿、微小世界、从珊瑚到远洋、冰岸与森林、沿水寻踪和漫游全园。每条路线都支持逐站切换和自动播放。

## 巡场与步道

在[稀树草原](https://chrisouta.github.io/3d_zoo/?lang=zh#zone/1)入口，戴宽檐帽的饲养员会向你招手。点巡场饲养员或散步的游客，可以看到他们的回应。在湖心、桥上和展馆里，人们沿路行走、停下观察、转身或让行。巡场和散步的人物按距离加载，近距离观察动物时会隐藏。三维视图的标签位置与动物和镜头逐帧同步。

## 洞穴、讲解屏与补给点

点[园内设施](https://chrisouta.github.io/3d_zoo/?lang=zh#places)或按 **U**，可以选择观察隧道、讲解屏、观察卡册和店铺。地图里的「设施分布」标出洞穴和补给点。选中地图上的普通展区编号，也能在右侧找到该展区的讲解屏和附近的店铺。

| 展区 | 步道入口 | 地下隧道 | 固定机位 |
| --- | --- | --- | --- |
| A1 稀树草原 | [细尾獴栈道](https://chrisouta.github.io/3d_zoo/?lang=zh#entrance/meerkat) | [细尾獴](https://chrisouta.github.io/3d_zoo/?lang=zh#den/meerkat) | [正面](https://chrisouta.github.io/3d_zoo/?lang=zh#den/meerkat/1) · [侧面](https://chrisouta.github.io/3d_zoo/?lang=zh#den/meerkat/2) |
| A3 风蚀台地 | [袋熊入口](https://chrisouta.github.io/3d_zoo/?lang=zh#entrance/wombat) | [普通袋熊](https://chrisouta.github.io/3d_zoo/?lang=zh#den/wombat) | [正面](https://chrisouta.github.io/3d_zoo/?lang=zh#den/wombat/1) · [侧面](https://chrisouta.github.io/3d_zoo/?lang=zh#den/wombat/2) |
| B3 高山草甸 | [穴兔入口](https://chrisouta.github.io/3d_zoo/?lang=zh#entrance/rabbit) | [欧洲穴兔](https://chrisouta.github.io/3d_zoo/?lang=zh#den/rabbit) | [正面](https://chrisouta.github.io/3d_zoo/?lang=zh#den/rabbit/1) · [侧面](https://chrisouta.github.io/3d_zoo/?lang=zh#den/rabbit/2) |
| B4 山麓林地 | [獾洞入口](https://chrisouta.github.io/3d_zoo/?lang=zh#entrance/badger) | [美洲獾](https://chrisouta.github.io/3d_zoo/?lang=zh#den/badger) | [正面](https://chrisouta.github.io/3d_zoo/?lang=zh#den/badger/1) · [侧面](https://chrisouta.github.io/3d_zoo/?lang=zh#den/badger/2) |

在主步道面向拱门，按住 W 或向前推手机摇杆，沿十级台阶走到观察窗。拖动视角转身，可从原路走回主步道。门口也可以点「走进隧道」自动走到窗前，中途可以接管方向。通过设施列表或洞内镜头链接可直接抵达地下。按 1、2 切换洞内镜头，0 返回隧道，Esc 返回入口。洞内镜头支持暂停、转动、变焦、拍照和模拟夜视。镜头来自三维渲染，夜视采用灰度增亮。地上和地下分别布置演示个体，洞内继续沿用地面的尺寸基准，动物不会在两个场景之间穿行。洞室为便于观察而设计，地下通道长度不计入室外步道里程。在静态模式下可切换各机位的预渲染照片。

21 个展区都有[可点选的讲解屏](https://chrisouta.github.io/3d_zoo/?lang=zh#screen/0)，按展区轮播动物。点屏幕看解说、朗读、翻页或收集观察卡。卡册保存在当前浏览器。六家补给店分布在[湖心](https://chrisouta.github.io/3d_zoo/?lang=zh#shop/W)、[草原](https://chrisouta.github.io/3d_zoo/?lang=zh#shop/B)、[松林](https://chrisouta.github.io/3d_zoo/?lang=zh#shop/K)、[云雾森林](https://chrisouta.github.io/3d_zoo/?lang=zh#shop/N)、[花园](https://chrisouta.github.io/3d_zoo/?lang=zh#shop/S)和[海边](https://chrisouta.github.io/3d_zoo/?lang=zh#shop/X)。点柜台或小立牌可选择一份虚拟小吃或饮料。仅作游览互动，无需支付。返回步道后，点右上角的小标签即可用完。

游客隧道与多高度展窗参考[泽西动物园的细尾獴展区](https://www.durrell.org/visit-jersey-zoo/meet-our-animals/mammals/slender-tailed-meerkat/)和[明斯特动物园的展区记录](https://zoolex.org/gallery/show/1078/)。固定机位的呈现参考[史密森尼国家动物园的地下动物摄像头](https://nationalzoo.si.edu/animals/naked-mole-rat-cam-faqs)。动物习性参考[圣迭戈动物园](https://zoo.sandiegozoo.org/animals/meerkat)、[澳大利亚博物馆](https://australian.museum/learn/animals/mammals/bare-nosed-wombat/)、[密歇根大学动物多样性资料库](https://animaldiversity.org/collections/contributors/cynthia_parr/rabbit_hole/)及[美国国家公园管理局](https://www.nps.gov/thro/learn/nature/american-badger.htm)。

## 动物造型

[细尾獴](https://chrisouta.github.io/3d_zoo/?lang=zh#animal/meerkat)的直立与四足形态由 `suricata.js` 单独生成，按图鉴的 27.5 厘米头体长定标。地面和地下使用同一套造型，眼罩、耳廓、触须、脚爪和尾尖都可近看。资源目录与历史来源清单中保留早期模型记录。

[200 种动物造型对照表](MODELS.md) 记录每种动物的改动。打开[小熊猫](https://chrisouta.github.io/3d_zoo/?lang=zh#animal/redpanda)看尾环、眼斑和爪子，或打开[鸵鸟](https://chrisouta.github.io/3d_zoo/?lang=zh#animal/ostrich)看头颈、翼羽和脚趾。拖动旋转，滚轮或双指缩放，暂停后仍能换角度。卡片里的照片和资料链接可以用于对照。

## 动作观察

打开[动物动作观察手册](MOTION.md)，点击物种名称可以直接打开近景。卡片顶部的 **1×** 依次切换到 **0.5×**、**0.25×** 和原速。旁边的按钮可以暂停和继续，暂停时仍能转动视角。切换倍速也会恢复播放。回到步道后，倍速不影响行走和自动漫游。需要 WebGL 2 实时模式。

例如观察[美洲豹](https://chrisouta.github.io/3d_zoo/?lang=zh#animal/jaguar)伸展时的前爪支撑、[啄木鸟](https://chrisouta.github.io/3d_zoo/?lang=zh#animal/woodpecker)的喙与树干接触、[切叶蚁](https://chrisouta.github.io/3d_zoo/?lang=zh#animal/ant)的交替支撑或[蓝鲸](https://chrisouta.github.io/3d_zoo/?lang=zh#animal/bluewhale)的背部与尾鳍。每种动物的行为按模型姿态编排，部分物种保留停栖或伏卧姿势。所有动作都属于三维演示。

## 园区规划和比例

雪岭水源、两侧的河谷和森林、南部的温室与外海围绕湖心亭 W 展开。不同栖息地以地形、水系和植被衔接。四座桥从湖心通向 A、B、C、E 区，D 区可从森林或河岸抵达。八条户外支路在观景亭之后接回主路，玻璃温室则可以从中央绿岛的两侧绕行。不同高度的步道设计参考了[新加坡万态 Rainforest Wild Asia 的游线介绍](https://www.mandai.com/en/about-mandai/media-centre/Singapores-fifth-wildlife-park-Rainforest-Wild-Asia-to-open-in-March-2025.html)。

园内步道中心线总长约 3,916 米，含联络路和支路。步行视点在路面上方 1.65 米。分区代码按游览顺序排列，网址仍兼容旧编号，`#zone/13` 指向湖心亭。实体分布为 81 种户外动物、50 种玻璃展箱动物和 69 种水生动物。幼体、同伴、珊瑚和背景鱼群不另计入物种总数。

| 大区 | 物种数 | 依次可到达的展区 | 观察方式 |
| --- | ---: | --- | --- |
| A 赤土河谷 | 29 | A1 稀树草原、A2 旱原与湿地、A3 风蚀台地、A4 岩岭猎手、A5 象群与河湾 | 水塘边远眺兽群，登上支路俯看狐獴，再到砂岩下观察袋鼠 |
| B 雪岭源流 | 29 | B1 北方针叶林、B2 极地海岸、B3 高山草甸、B4 山麓林地 | 针叶林沿坡上升至冰壁，山脊两侧过渡到竹林和林间空地 |
| C 云雾森林 | 36 | C1 林间沼泽、C2 雨林树冠、C3 树梢飞廊、C4 两栖爬行馆 | 从芦苇池和瀑布走上树冠栈道，回到低处看栖木与林床 |
| D 百花温室 | 37 | D1 林溪温室、D2 花与访客、D3 昆虫与蛛形纲 | 环绕成对的穹顶与绿岛，点选玻璃前的铭牌，镜头移近叶、花与枯木 |
| E 河海之滨 | 69 | E1 河流与湖泊、E2 潮间带、E3 珊瑚礁海域、E4 远洋观测站、E5 深蓝峡谷 | 河床细节、头顶透明拱廊和大型远洋观察窗依次展开 |

一个世界单位等于一米。动物按资料中的全长、肩高、翼展、吻肛长、背甲长等指标分别定标。微距观察移动相机，动物在场景中保留原来的大小。近景标尺适用于焦点所在的平面。比例对照使用同一缩尺下的正交轮廓，可以选择另一种动物、1.7 米成人、宽 85.6 毫米的卡片或 1 厘米方格。

个体尺寸是有资料依据的展示取值，姿态、弯曲和透视会影响可见轮廓。部分展项采用外形相近的模型，辨认物种时请对照图鉴实拍。远洋观察窗模拟外海视角。园区是为线上游览设计的虚拟场景，不能据此推导饲养条件、动物福利标准或实际工程规格。完整定标值和引用链接见 [资料清单](SOURCES.md)。

## 操作

- 电脑上用 **WASD** 行走，按住 **Shift** 加速。拖动环视，方向键调整视线，滚轮或加减键缩放。**F** 切换指针锁定，**G** 切换全屏。
- 触屏用左下摇杆移动，拖动转向，双指缩放。点动物、铭牌或展柜进入观察。近景中可旋转视角或展开实拍。
- 按 **V** 来回切换三维鸟瞰和步道，按 **M** 看地图，**C** 查图鉴，**T** 选路线。**L** 开关名称，**I** 显示分区说明或折叠观察卡。**[** 和 **]** 换区，**J** 和 **K** 在当前展区或路线内换动物。
- 按 **B** 收藏当前动物，**N** 切换白昼和黄昏，**P** 下载场景画面，**H** 收起界面，**R** 重置视角，**Esc** 返回。设置里可暂停动物动作、调整画质、查看署名或打开图文导览册。
- 初始静音。点击扬声器后，各区的环境音随位置淡入淡出。观察卡的朗读使用浏览器语音合成，语言和音色由设备提供。语言、画质、已观察和收藏等记录保存在本机浏览器内。

选中地图编号可预览沿途路线，再点「直接前往」或「沿路漫游」。自动行进支持 1、2、4 倍速，方向键或拖动即可打断。近距离目的地只显示直达。图鉴可按名称、学名、展区、观察状态和收藏筛选。

## 兼容性

实时模式使用 WebGL 2，建议打开浏览器硬件加速。模型按区域加载，近邻展区按内存策略保留或释放。自动档根据设备和渲染速度调节分辨率。可用 `?quality=low` 减少绘制负担或用 `?quality=high` 优先画面细节。WebGL 2 无法初始化时会启用由相同场景渲染的静态导览，亦可用 `?stills` 主动打开。静态导览支持切换展项、读图鉴和使用路线，不能自由行走。

## 维护和验证

- `dist/catalog.js` 保存三语文字、定标与照片信息。`plan.js` 和 `collection.js` 组合分区、动物与路线。`ranges.js`、`cases.js`、`waters.js` 定义位置和生境。
- `delta.js` 记录全园坐标和路段，`navigation.js` 负责碰撞与最短路径，`walkways.js` 和 `gateways.js` 生成桥、平台和入口。`basin.js`、`valley.js`、`landscape.js`、`ecology.js` 和 `roofscape.js` 生成地形、水系、植物与远景建筑。
- `space.js`、`venue.js` 和 `engine.js` 控制空间、加载、通行与相机。`specimen.js`、`bounds.js`、`motion.js` 负责模型的姿态、比例和动画。`light.js`、`optics.js` 负责光照、水面倒影、接触阴影及焦外效果。
- `sea-door.js` 让滑门、入口遮挡和视野判断共用同一组尺寸。`aquarium.js` 生成门廊和展池，`screening.js` 根据门洞和展窗筛选视野内的物体。
- `articulate.js` 按静态网格的关节位置分配蒙皮权重。`performance.js`、`behaviour.js` 和 `landmotion.js` 编排陆地动物的动作。`locomotion.js` 把行走和飞行与实际路径长度关联。`minimotion.js` 和 `mini-*.js` 控制展箱中的关节。`currents.js`、`flippers.js` 和 `waterlife.js` 处理水中路径、游姿和底栖运动。
- `ailurus.js`、`struthio.js`、`penguins.js` 和 `owls.js` 分别生成小熊猫、鸵鸟、企鹅和鸮的立体模型。`naturalist.js`、`landdetail.js`、`marinefeatures.js` 和 `mini-detail.js` 负责原网格与新增表面及器官的结合。
- `app.js`、`ui.js`、`controls.js`、`atlas.js` 与 `records.js` 管理游览界面。`book.js` 用同一份数据生成手册。`views` 和 `profiles` 存放实时场景导出的图览和对照轮廓。
- 使用 `npm test` 检查路径连通、展柜间距、定标、三语资料、许可、模块和资源。修改资料后，执行 `node tools/sources.mjs` 更新 [资料与许可清单](SOURCES.md)。再发布时请随附相应的归属和许可。

以下浏览器测试是可选的。保持本地服务运行，在另一个终端执行命令。需要可用的 WebGL 2 和 Chromium。

```sh
npm install --no-save playwright@1.55.0
npx playwright install chromium
node tools/test-browser.mjs --all
node tools/test-circuit.mjs
node tools/test-motion.mjs
node tools/test-facilities.mjs
node tools/test-patrol.mjs
node tools/test-walkthrough.mjs
node tools/test-labels.mjs
node tools/test-aquarium.mjs
node tools/bench-walk.mjs
```

第一个脚本测试桌面、触屏、静态模式、三语手册和全部 200 个近景。第二个脚本通过键盘实际跨越各区交界并往返四座桥，检查环境音按需启停。第三个脚本为每个物种采样 12 个时点，检查几何属性、顶点索引和蒙皮权重，固定相机并移除场景背景和路径位移，再比较姿态，同时检查暂停与三档速度。可在命令后加物种 ID 来检查单个物种。设 `ZOO_QUALITY=low` 复查低画质，设 `MOTION_DIR` 可保存连续画面与采样结果。可用 `ZOO_URL` 指定其他本地服务地址，`CHROME` 指定 Chromium 路径，`CHROME_ARGS` 提供额外启动参数。

第四个脚本检查地上入口、地下行走、双机位、夜视、观察卡持久化、取餐和静态图览。更改洞室后用 `node tools/render-burrows.mjs` 重绘十二张机位图。只更新展区图可运行 `node tools/render.mjs --zones`。

`test-patrol`、`test-walkthrough` 与 `test-labels` 分别核对巡场路线与桥面位置、拱门到玻璃展窗的连续行走与返程、转向时三维投影和屏幕标签的位置。

`test-aquarium` 对照隐藏和显示水体时的像素，逐一检查五馆两端的天空、侧墙、门楣，以及门洞和馆内展窗。

`bench-walk` 在 1440 × 900 分辨率下重放远洋馆入口、馆内转向、珊瑚礁步道与草原环视。每段预热后记录 150 帧，输出单帧耗时中位数、P95、平均绘制调用数与三角形数。计时包含一次像素回读以等待 GPU 完成。建议在同一设备上关闭其他图形任务后对比。默认使用高画质，环境变量 `ZOO_QUALITY=low` 可切换轻量档。

更改模型后执行 `node tools/render.mjs ant jumping`，会覆盖指定展项的缩略图、展区图和轮廓投影。不带参数时重绘全部展项。此操作需要上述浏览器环境。

重新绘制地图底图请执行 `node tools/draw-plan.mjs`。它按地形、岸线、建筑和动物模型生成插画底图。道路和当前位置由网页叠加。执行 `node tools/draw-sheet.mjs` 可在 `output` 中生成两页规划图 PDF 及首页 PNG。可用 `PLAN_DIR` 另设目录，并用 `PUBLIC_ZOO` 指定 PDF 链接所用的站点根网址，默认使用本地服务地址。

导览册和三维场景来自同一套数据。动物的主体包括代码生成的曲面、经处理的三维素材，以及两者组合的复合模型。长颈鹿按南方长颈鹿的实拍与学名编目，模型展示一般体形。中部鬃狮蜥模型所依据的扫描标本只鉴定到属。个体与同伴存在体形差异，展示动画也可能在某些视角与地表或其他个体重叠。
