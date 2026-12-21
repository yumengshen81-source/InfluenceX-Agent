# InfluenceX · 达人运营技能中心

**Ten creator marketing skills for campaign teams.** Compare creators, estimate collaboration costs, review scripts against captions, and export results to Excel. The ten local workflows run without a model key. Optional YouTube search and AI review require your own provider credentials.

本项目基于 [oratis/influencex](https://github.com/oratis/influencex) 二次开发。上游提供登录、工作区、营销活动和 Agent 运行框架。本版本新增中文技能中心、10 个达人运营技能、Excel 批处理、可选模型复核与 YouTube 搜索，以及 Garden 界面主题。保留上游 [MIT 许可证](LICENSE)。

## 先试一次报价测算

启动后进入「技能中心 → 报价测算 → 载入示例 → 运行技能」。示例报价为 2,000，预计播放 50,000 次，点击率 2%、注册率 15%、注册后付费率 8%。预期付费人数为 12。若单个付费用户的毛利 LTV 为 150，目标毛利回报倍数为 2，总合作成本上限为 900。所有金额使用同一币种。示例数据仅演示算法。

## 本地启动 / Quick start

使用 Node.js 24.x 和 npm。在仓库根目录依次执行以下命令。

```sh
npm ci
npm --prefix client ci
npm run setup:local
npm run build
npm start
```

打开 [本机登录页](http://127.0.0.1:18761/#/login)，使用本机生成的 `.env` 中的 ADMIN_EMAIL 和 ADMIN_PASSWORD 登录，再进入 [技能中心](http://127.0.0.1:18761/#/skills)。初始化脚本只运行一次，已有配置不会被覆盖。若端口被占用，可在首次启动前修改 PORT 和 OAUTH_CALLBACK_BASE。修改配置后重启服务。系统默认监听 127.0.0.1，使用本地 SQLite。

## 10 个技能

| 任务 | 输入与输出 |
| --- | --- |
| 受众匹配 | 用目标词和排除词筛选内容、评论，保留命中证据 |
| CQS 质量评分 | 对同平台、同垂类的互动率、书签率、触达效率进行百分位加权 |
| 竞品达人反查 | 查找导入帖文中的品牌与披露词，或选用 YouTube 搜索 |
| 报价测算 | 根据转化假设反推可接受的总成本 |
| 合作 Brief | 整理受众、卖点、创意、交付与审核要求 |
| 个性化建联 | 按选题生成中英文邀约及跟进草稿 |
| 数据异常排查 | 提示播放集中、重复评论等需要人工核对的信号 |
| 投放效果诊断 | 定位首个低于目标的转化环节 |
| 脚本与成片审核 | 按时间戳核对脚本和字幕，画面需人工检查 |
| 四周投放规划 | 倒推联系人数、预算与周计划 |

支持 .xlsx 首个工作表、表格粘贴和手动输入。每批最多 1,000 行，比例填写 2% 或 0.02。CQS 使用 40% 互动、40% 收藏、20% 触达，同组至少 3 条有效数据。品牌提及不证明付费合作。评分仅供人工决策参考。

## 数据与外部服务

- 技能中心的基础计算在浏览器内进行。选择 AI 复核会发送资料到配置的模型服务，在线搜索会向 YouTube 发送关键词。经后端 Agent 运行的输入输出可能保存在工作区记录中。
- 可选配置包括 YOUTUBE_API_KEY 和模型服务密钥。联网操作可能产生费用或占用配额。请先用示例资料测试。
- 本版本供本机演示与开发。仅使用有权处理的资料。不要将真实名单、密钥、会话、数据库、投放数据或日志提交到版本库。不要直接暴露到公网。
- 更完整的发布检查见 [发布说明](docs/RELEASE.md)。

## 开发与测试

```sh
npm test
npm --prefix client test
```

业务规则位于 [skills.mjs](client/src/skills.mjs)，页面位于 [SkillCenter.jsx](client/src/pages/SkillCenter.jsx)，后端由 [skills.js](server/agents-v2/skills.js) 注册。前后端均采用同一份规则，技能中心无需导入个人运营文档。
