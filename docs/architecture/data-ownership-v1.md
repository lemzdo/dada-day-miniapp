# V1 数据归属：Miniapp CloudBase 与 Web/PostgreSQL

- 状态：`ACCEPTED_V1_DECISION`
- 批准日期：2026-10-07
- 适用范围：PB-36；生产小程序与 Web/PostgreSQL 的数据面归属和发布边界
- 决策依据：L0 已批准本 ADR 的 V1 决策
- 实施证据包括源码审查和 2026-11-27 同一 RC 的实际请求
- PB-36 已 `CLOSED`

## 决策

1. **CloudBase 是生产 Miniapp 唯一业务真源与读写 owner。** 用户、衣物、上传、穿搭、收藏、穿着历史及相关 profile 由小程序 Cloud Functions 读取或修改；小程序本地存储只保留现有合同允许的缓存、恢复投影和短期 workflow reference。
2. **Web/PostgreSQL 保留为独立 Demo 数据面。** 它服务于自己的 Demo 用户和数据，不作为生产 Miniapp 的管理后台、镜像、备用读取源或迁移目标。V1 不新增双写、同步、身份映射或跨数据面合并。
3. **当前 V1 RC 已核实请求边界。** 实际小程序请求走 CloudBase。当前 Web Demo 以本机 Next.js 和本机 PostgreSQL 为目标。当前 RC 范围内的两个入口独立，PB-29 可复用这项证据。
4. V1 不迁移任何数据。未来若要让 PostgreSQL 承接生产 Miniapp 数据，必须另立并批准迁移合同，完成身份映射、回滚和发布门禁后再切换。

## V1 领域归属

| 领域 | 生产 Miniapp canonical source / 读写 owner | Web/PostgreSQL V1 | 次级数据、同步和冲突规则 |
| --- | --- | --- | --- |
| 用户身份、资料、容量、偏好 | CloudBase `users`；Cloud Function 从微信运行态取得 `OPENID`，按 `_openid` 隔离 | PostgreSQL `users` 仅属于 Web Demo；其 `id` 是 UUID，`wechat_openid` 唯一 | Miniapp L0/L1 只作运行态或恢复投影。没有跨库身份映射；不按相似 OpenID 自动关联或合并 |
| 衣物、上传、图片资产 | CloudBase `clothes`、`upload_batches`、`upload_images`、`clothes_drafts` 与 Cloud Storage；Miniapp Cloud Functions 负责查询和写入 | PostgreSQL 同名衣物/上传表及 Web 本地上传路径属于独立 Demo | Miniapp 本地只保存既有合同准许的引用/投影。V1 不复制衣物或图片，不允许跨库回退读取 |
| 推荐批次、穿搭 | CloudBase `recommendation_batches_v2` 与 `outfits`；Cloud Functions 负责生成、读取和更新 | PostgreSQL `outfits` 只保存 Web Demo 数据 | 推荐批次和客户端快照不是另一个真源。V1 无镜像、无同步；同名记录不表示同一实体 |
| 收藏、穿着、历史 | CloudBase `favorite_outfits` 与 `outfit_history` | PostgreSQL `outfits.isFavorite` 与 `outfit_history` 是独立 Demo 模型 | 两边的关系、快照及身份语义不保证一一对应；禁止拼接、覆盖或静默合并 |
| 天气 | 外部天气响应为来源；CloudBase `weather_cache` 是可重建服务端缓存 | PostgreSQL `weather_cache` 只缓存 Web Demo 的查询 | 任一缓存都不是另一数据面的同步源；Miniapp last-known 本地天气仍按本地缓存合同处理 |
| AI 点评、行为事件、learned profile | CloudBase `outfit_ai_reviews`、`outfit_behavior_events`、`learned_style_profiles`；由 `generateOutfit`、`trackOutfitBehaviorEvents`、`refreshLearnedStyleProfile` 等对应 Cloud Functions 读写 | Web/PostgreSQL 无 canonical copy，也不与 CloudBase 同步 | 只由 CloudBase 保存与消费；任何 Web 展示或分析不得自行复制成生产真源 |
| Web 专属能力 | 当前源码未发现 Miniapp 对应的生产 owner | `share_records`、`reminders`、`wardrobe_analyses` 等由 Web/PostgreSQL 自己拥有 | 保持 Demo 范围；进入生产 Miniapp 前须另行确定 owner 和发布范围 |

## 身份与冲突规则

Miniapp Cloud Functions 使用 `cloud.getWXContext().OPENID` 并把它作为 CloudBase `_openid` 用户域。Web 登录路径在 PostgreSQL `users` 中按唯一 `wechat_openid` 查找或创建用户，再以 PostgreSQL UUID 作为 Web token subject。仓库没有 CloudBase user ID 到 PostgreSQL user ID 的映射表、映射 API 或同步实现。两个路径出现相似的 OpenID 字段不足以证明两条记录已绑定。

V1 将两个数据面视为不同用户域：Miniapp 生产操作始终以 CloudBase 为准；Web Demo 记录留在 Demo 域。若以后需要迁移或关联账号，必须由可信服务端以已验证身份创建显式、一对一、可审计的映射，报告重复、缺失和歧义项；不得接受客户端提交的目标用户 ID，不得自动挑选或合并冲突记录。无映射、重复映射或字段语义冲突时停止该用户迁移，保留 CloudBase 原记录并进入人工/产品裁定。

## 读写、同步与迁移合同

- V1 生产 Miniapp 只读写 CloudBase；生产请求不把 Web/PostgreSQL 作为 fallback。Web/PostgreSQL 只在经验证隔离的 Demo 环境内读写自己的数据。
- V1 不建立双写、后台复制、定时同步、隐式导入或跨端合并。若运行态观察到生产 Miniapp 数据流进入 Web Demo，或 Web Demo 写入影响生产 Miniapp，先停止发布/写入并按数据隔离故障处理；不得把它解释为正常同步。
- 任何未来迁移均需单独 ADR 和 release gate，至少包括：按领域盘点源/目标结构与保留删除义务；备份并冻结迁移窗口或记录可重复高水位；建立显式身份映射；幂等导出/转换/导入；影子读取与数量、主键、关系、快照和抽样字段核对；列出未映射、重复、孤儿和冲突记录；指定唯一写 owner 后切换。
- 回滚计划须保留 CloudBase 源数据和可恢复备份直到回滚窗口结束。目标尚未接受写入时可将路由退回源端；目标已接受写入时，必须先执行并验证有界、审计过的数据协调方案，不能依靠未定义的反向同步。回滚、前向修复或迁移任一项没有可验证步骤时，不得切换。
- 迁移审计记录 run ID、源/目标环境和 schema 版本、分领域数量、映射覆盖率、重复/孤儿/冲突数、验证结果、操作者和批准；使用脱敏标识，不把原始 OpenID、密钥或图片内容写入审计报告。迁移前后须核对数据保留、删除和用户控制语义。

## V1 发布顺序与未满足 gate

1. PB-12 的 CloudBase 环境、集合、索引、权限和配置远端核验是独立发布 gate，不属于本 ADR 的 PB-36 remaining。
2. PB-36 的同一 RC 请求边界于 2026-11-27 通过。若未来 Web 启用生产用户入口，须另核部署数据库归属及认证配置，并确认禁用开发认证。
3. PB-29 可引用本 ADR 的请求证据。V1 整体发布状态由 `docs/PROBLEM_LIST.md` 的发布门禁汇总。
4. Web/PostgreSQL 转为生产 owner、将其退役或合并任何数据都不属于该 RC；必须另立迁移/退役决策并完整验收。

## 退役条件

V1 不退役 CloudBase 或 PostgreSQL。Web Demo 可在没有剩余 Demo 消费者、相关数据已按保留/删除义务处置且备份责任明确后单独退役。若未来迁移生产 Miniapp 到其他数据面，只有在新 owner 的身份映射、全领域完整性、用户可见语义、运行态读写、隐私/生命周期、审计、备份和回滚窗口均验收通过，且旧数据面确认无读写者后，才可批准 CloudBase 退役；否则 CloudBase 继续是生产真源。

## 当前证据与未知项

- `docs/architecture/local-data-and-cache.md` 已将 CloudBase 定为 Miniapp 真源，并将 Web/PostgreSQL 描述为无映射、无同步的独立可写数据面；本 ADR 补齐其角色和 V1 发布合同。
- `apps/miniapp/src/lib/cloud.ts` 与 `apps/miniapp/src/config/cloud.ts` 显示小程序初始化 CloudBase 环境并调用 Cloud Functions；`login`、`getWardrobe`、`confirmClothesDrafts`、`generateOutfit` 等函数读写 CloudBase 集合，并用 `OPENID`/`_openid` 做用户隔离。
- `apps/web/src/app/api/v1/**` 通过 Web BFF、`getUserIdFromRequest` 和 Drizzle repositories 访问 PostgreSQL；`apps/web/src/lib/db/schema.ts` 定义独立 UUID 用户和业务表。
- 当前 Web Demo 的本地配置和实际探针均见下节。本地开发认证适用于这个 Demo，当前 RC 无 Web 生产用户认证入口。
- 静态检索未发现 CloudBase 与 PostgreSQL 的同步、双写、跨面查询或身份映射实现。

## 2026-11-27 RC 请求证据

| 路径 | 当前请求和目标 | 数据 owner |
| --- | --- | --- |
| 生产 Miniapp | DevTools 当前登录、`develop` 构建，用 `wx.cloud.callFunction` 请求生产 CloudBase 的 `generateOutfit`。列表修复部署回验后，Favorite 和 History 均返回 `code=0` 并正常渲染。首进 request ID 分别为 `bd95db27-fcdb-4c0b-a0ff-fde5b64e7488` 和 `5854034f-734a-4d0f-be71-254d4d3c9271`。 | 生产 CloudBase |
| Web Demo | 同一源码基线启动 `next dev`，`127.0.0.1:3000/api/v1/dict/categories` 返回 HTTP 200。`GET /api/v1/clothes?page=1&pageSize=1` 返回 HTTP 500，服务端日志 `ECONNREFUSED`，本地 `DATABASE_URL` 指向 loopback PostgreSQL `5432`。 | 独立 Demo PostgreSQL |

本轮检查范围内无远端 Web 部署目标。Miniapp 和 Web 的业务请求边界与源码一致。`MINIAPP_TOUCHES_POSTGRES_IN_PRODUCTION=NO`、`WEB_DEMO_USED_BY_MINIAPP_PRODUCTION=NO`。本地 PostgreSQL 服务不可达影响 Demo 的衣物列表。后续如果需要整合数据面，按上线后架构工作另立决策。
