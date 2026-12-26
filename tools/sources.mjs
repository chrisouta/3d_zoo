import { code } from '../dist/delta.js'
// Generate the readable attribution index from the records used by the website.
import { readFile, writeFile } from 'node:fs/promises'
import { exhibits, scans, measure, byId } from '../dist/collection.js'
import { areas } from '../dist/plan.js'
const glb = JSON.parse(await readFile(new URL('../dist/credits/models.json', import.meta.url), 'utf8'))
const safe = (text) =>
  String(text)
    .replace(/[|]/g, '&#124;')
    .replace(/[\r\n]+/g, ' ')
    .replaceAll('[', '&#91;')
    .replaceAll(']', '&#93;')
    .replaceAll('<', '&lt;')
function link(text, url) {
  return '[' + safe(text) + '](<' + url.replaceAll(' ', '%20').replaceAll('>', '%3E') + '>)'
}
const lines = [
  '# 森屿动物园的资料、素材与许可',
  '',
  '条目按游览顺序排列。尺寸列给出展出个体的一项定标值。种群范围、性别、年龄和测量口径见旁边的说明及链接。模型姿态会改变正投影宽度。部分展项采用外形相近的三维模型，辨认物种时请对照实拍。',
  '',
  '## 尺寸与动物资料',
  '',
  '| 分区 | 展项 | 学名 | 定标值 | 资料中的范围或说明 | 参考 |',
  '| --- | --- | --- | --- | --- | --- |',
]
for (const a of exhibits) {
  const caption = code(a.zone) + ' ' + areas[a.zone].title[0]
  lines.push(
    '| ' +
      caption +
      ' | ' +
      link(a.zh.animal, 'dist/views/' + a.id + '.webp') +
      ' | *' +
      safe(a.latin) +
      '* | ' +
      a.zh.metric +
      ' ' +
      measure(a.size) +
      ' | ' +
      safe(a.zh.ref) +
      ' | ' +
      link(a.source, a.url) +
      (a.calibration ? ' · ' + link('定标补充', a.calibration) : '') +
      ' |',
  )
}
lines.push(
  '',
  '## 实拍照片',
  '',
  '图鉴、展板和手册中的实拍照片来自 Wikimedia Commons。已调整显示尺寸、裁切或压缩，原始文件页列出作者与许可说明。',
  '',
  '| 展项 | 原作 | 摄影或署名 | 许可 |',
  '| --- | --- | --- | --- |',
)
for (const a of exhibits) {
  let p = a.photo
  lines.push(
    '| ' +
      link(a.zh.animal, 'dist/' + p.image) +
      ' | ' +
      link(p.title, p.url) +
      ' | ' +
      safe(p.author) +
      ' | ' +
      link(p.license, p.licenseUrl) +
      ' |',
  )
}
lines.push(
  '',
  '## 三维素材',
  '',
  '模型经 [Objaverse 1.0](https://huggingface.co/datasets/allenai/objaverse)（[ODC-By](https://opendatacommons.org/licenses/by/1-0/)）获取。原作链接指向 Sketchfab。商业使用 [Digital Life](https://www.digitallife3d.org/) 项目的模型前请与原项目方联系。',
  '',
  '改编包括去除底座、姿态和比例调整、网格精简、材质压缩、重新着色、骨骼或顶点动画。改编素材及由其生成的轮廓和场景保留对应许可。除主展动物外，这里还列有幼体、同群个体和珊瑚等配景。',
  '',
  '本版重新建立了小熊猫、鸵鸟、帝企鹅及幼鸟、非洲企鹅、小蓝企鹅、大雕鸮和雪鸮的几何体。项目保留相应旧素材及其署名供版本追溯。原有模型还用于鸵鸟定标。其他物种的加工还包括局部细分、重建眼睛及附肢、增加毛羽与调整纹理采样。详见[逐种造型记录](MODELS.md)。',
  '',
  '另外，项目用代码构造了' +
    exhibits
      .filter((e) => !(e.id in glb))
      .map((e) => e.zh.animal)
      .join('、') +
    '。',
  '',
  '| 本地文件 | 原作 | 作者 | 许可 |',
  '| --- | --- | --- | --- |',
)
for (const [id, m] of Object.entries(glb)) {
  lines.push(
    '| ' +
      link(id + '.glb', 'dist/fauna/' + id + '.glb') +
      (byId[id] ? ' · ' + byId[id].zh.animal : '') +
      ' | ' +
      link(m.title, 'https://sketchfab.com/3d-models/' + m.uid) +
      ' | ' +
      link(m.author, m.profile) +
      ' | ' +
      link(m.license, m.url) +
      ' |',
  )
}
lines.push(
  '',
  '## 景观、声音、代码与字体',
  '',
  '- [Meridian Museum](dist/credits/meridian-MIT.txt) © 2026 chrisouta，MIT。沿用植物、天空与建材，改写植被解码程序。另附 [EZ Tree 的 MIT 许可](dist/credits/ez-tree-MIT.txt)。',
  '- [Poly Haven](https://polyhaven.com/license) 的 CC0 扫描资产与材质包括 ' +
    scans.map((k) => link(k, 'https://polyhaven.com/a/' + k)).join('、') +
    '。',
  '- 草地、林间、湖边、水下与海岸的声音由 Sound 生成，经裁切、滤波、交叉淡化、混音和压缩，用作环境氛围。',
  '- [Three.js r180 与 GLTFLoader](dist/three-LICENSE.txt)、[meshoptimizer](dist/credits/meshoptimizer.txt)、[Lucide](dist/lucide-LICENSE.txt)。',
  '- [Marcellus](dist/credits/marcellus.txt)、[Noto Sans SC](dist/assets/OFL.txt)、[Noto Sans JP](dist/credits/notosansjp.txt)、[Noto Serif SC](dist/credits/notoserifsc.txt)、[Noto Serif JP](dist/credits/notoserifjp.txt) 使用 SIL Open Font License，随项目提供字形子集。',
  '',
)
await writeFile(new URL('../SOURCES.md', import.meta.url), lines.join('\n'))
