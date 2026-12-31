# 词隙 · 四六级单词速刷

> 把会的划掉，把不会的留下。

一套为「已经认识大多数单词、只想快速过一遍查缺补漏」的学习者设计的四六级词汇过筛工具。
**单文件、纯前端、零依赖、完全离线**——下载 `词隙-四六级速刷.html`，双击用浏览器打开就能用。

## 预览

| 首页 | 翻卡速刷 |
| --- | --- |
| ![首页](docs/home.png) | ![翻卡速刷](docs/drill.png) |
| **辨义四选一** | **词条详情** |
| ![辨义四选一](docs/quiz.png) | ![词条详情](docs/detail.png) |
| **学习数据** | **深色模式** |
| ![学习数据](docs/stats.png) | ![深色模式](docs/home-dark.png) |
| **词库检索** | **移动端** |
| ![词库检索](docs/library.png) | ![移动端](docs/mobile.png) |

## 特性

- **完整词库，分开进度**：四级 4,543 词、六级 3,991 词（去重合计 6,661 词），两套独立词库、独立掌握记录与统计；六级额外提供「六级新增」范围（2,118 词）。
- **按词频三级分级**：高频核心 / 中频进阶 / 低频拔高，四级 1,570 · 1,486 · 1,487，六级 1,337 · 1,327 · 1,327；分级只用于分组过筛，词库始终全量收录。
- **两种速刷模式**
  - 翻卡速刷：看词自评 `不认识 / 模糊 / 认识`，不熟的词自动回到本轮队列，直到点「认识」。
  - 辨义四选一：同档位、释义相似的干扰项，专治「眼熟但想不起」；答错回队列，答对自动进下一题。
- **查缺补漏**：默认范围会先回炉标过「模糊 / 不认识」的词，再按词频补上没判断过的词。
- **每个词条尽量给全**：音标（英/美，可点读）、词性 + 精炼释义、完整释义与英文释义、词形变化、例句、常用短语、近义词、同根词、助记、真题练习；缺哪项就隐藏哪个区块，不留空位。
- **错词本**：自动收集标为「模糊 / 不认识」的词，按最近标记排序，可一键翻卡或辨义专练，也可在列表里直接标为已掌握。
- **学习数据**：掌握度环形图、分级进度、KPI（累计判断、认识率、连续打卡、已掌握）、12 周热力图、最近练习记录。
- **设置**：主题（跟随系统 / 浅色 / 深色）、英音美音、自动发音、不熟词本轮重现、按键音效；导出 / 导入 JSON 备份；按级别或全部重置。
- **键盘优先**：`Space` 翻面，`1 2 3`（或 `← ↑ →`）评级，`S` 发音，`Z` 撤销，`I` 词条详情，`/` 搜索，`?` 帮助，`Esc` 退出。
- **本地保存**：进度只存在浏览器 `localStorage`，不上传任何服务器；换设备前可导出备份。

## 使用

1. 下载本仓库的 [`词隙-四六级速刷.html`](词隙-四六级速刷.html)（约 3.4 MB）。
2. 双击用 Chrome / Edge / Firefox / Safari 打开（需要支持 `DecompressionStream` 的现代浏览器）。
3. 首次打开会有三步引导，点「开始速刷」即可先过 50 个词。

### 快捷键

| 按键 | 作用 |
| --- | --- |
| `Space` | 翻开卡片 / 下一题 |
| `1` `2` `3` | 不认识 / 模糊 / 认识（汇总页为 再刷错词 / 再来一轮 / 返回首页） |
| `←` `↑` `→` | 方向键快捷评级 |
| `1`–`4` / `A`–`D` | 辨义模式选择选项 |
| `S` | 朗读当前单词 |
| `Z` | 撤销上一题（含统计与队列状态） |
| `I` | 查看完整词条 |
| `/` | 聚焦词库搜索 |
| `?` | 打开快捷键帮助 |
| `Esc` | 退出本轮 / 关闭弹窗 |

## 词库与数据

| 项目 | 四级 CET-4 | 六级 CET-6 |
| --- | --- | --- |
| 词条数 | 4,543 | 3,991（其中六级新增 2,118） |
| 高频核心 | 1,570 | 1,337 |
| 中频进阶 | 1,486 | 1,327 |
| 低频拔高 | 1,487 | 1,327 |

**数据来源**

- 词书、例句、短语、近义词、同根词、助记、真题练习：公开项目 [kajweb/dict](https://github.com/kajweb/dict) 中的六本 CET 词书（CET4_1/2/3、CET6_1/2/3）。
- 完整释义、英文释义、音标、词形变化：有道词典公开 `jsonapi` 查询结果，经清洗合并（去领域标签、去人名姓氏义项、同词性合并、控制长度）。
- 词频分级：[hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords) 的 `en_50k.txt`。

**分级方法**：先剔除功能词，把内容词按词频三等分，再把功能词并入第 1 档，避免 `the / of / it` 一类词散落到中低频档。

**字段覆盖**（共 6,661 词）

| 字段 | 覆盖 | 缺口 |
| --- | --- | --- |
| 音标 / 精简释义 / 完整释义 | 6,661 | 0 |
| 例句 | 6,210 | 451 |
| 常用短语 | 5,105 | 1,556 |
| 近义词 | 6,191 | 470 |
| 同根词 | 5,404 | 1,257 |
| 词形变化 | 5,102 | 1,559 |
| 助记 | 2,938 | 3,723 |
| 真题练习 | 515 | 6,146 |

缺口来自源词书自身的覆盖度，未做编造填充；缺少的字段在卡背与详情中自动隐藏。

## 项目结构

```
词隙-四六级速刷.html      成品：内联 CSS / JS + gzip+base64 词库，单文件离线运行
src/
  index.html              页面骨架与加载态
  styles.css              设计 token（浅色 / 深色）、组件、响应式
  app.js                  全部应用逻辑（IIFE，零依赖）
scripts/
  bundle.py               打包：src + build/data.json → 单文件 HTML
  build_data.py           合并词书 / 释义 / 词频 → build/data.json，含清洗、分级、覆盖统计
  fetch_youdao.py         并发抓取并解析词典释义（增量写入，可续跑）
  browser.py              自写的极简 CDP 驱动（无头 Edge）
  test_*.py               端到端测试脚本
  shots.py                生成 README 截图
docs/                     README 用截图
data_raw/                 原始词书、词频表与抓取结果（大部分不入库，见 .gitignore）
```

## 构建

```bash
node --check src/app.js      # 语法检查
python scripts/bundle.py     # 重新打包 词隙-四六级速刷.html（读取 build/data.json）
```

完整数据重建（可选）：

```bash
# 1. 将六本词书解压目录、en_50k.txt、all_words.txt 放入 data_raw/
python scripts/fetch_youdao.py   # 抓取并缓存释义到 data_raw/youdao_ec.jsonl
python scripts/build_data.py     # 生成 build/data.json（约 6.3 MB）
python scripts/bundle.py         # 生成单文件 HTML
```

## 测试

测试脚本通过 CDP 驱动本机无头 Edge（需 `pip install websocket-client`，默认 Edge 路径 `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`）：

```bash
python scripts/test_flow.py     # 引导 → 翻卡 → 退出确认
python scripts/test_drill.py    # 整轮循环重现 → 汇总 → 错词重刷
python scripts/test_more2.py    # 错词本 / 弱项辨义 / 统计 / 设置 / 深色 / 移动端
python scripts/test_more3.py    # 六级切换 / 词条详情 / 导入导出 / 非法备份
python scripts/test_smart.py    # 查缺补漏的待攻克优先排序
python scripts/test_sparse.py   # 无例句词条的卡片背面
```

## 数据来源与声明

- 词书数据：[kajweb/dict](https://github.com/kajweb/dict)
- 词频数据：[hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords)
- 释义数据：有道词典公开接口整理
- 本项目与上述来源无关联；词条内容版权归原出处所有，仅供个人学习交流使用，请勿用于商业用途。
