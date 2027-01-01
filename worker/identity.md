# 年榜的 GitHub 署名

登录 ModelCost 后，年榜先显示当前 GitHub 用户名。用户明确确认后，榜单才公开该用户名。GitHub 登录仅核实当次会话里的用户名，用量仍由用户自行提交。取消展示不删除年榜记录，撤榜会同时删除署名和待确认的请求。

## 两个 Worker 的分工

在已有年榜数据库上应用 [0005.sql](../migrations/0005.sql)。年榜 Worker 的 `DB` 和主站 Worker 的 `YEAR_DB` 需绑定同一 D1 数据库。表 `board_identity_2026` 通过 `digest` 关联年榜，查询榜单时用 `LEFT JOIN board_identity_2026 AS i USING(digest)`，仅在 `i.login` 有值时公开用户名。更新年榜数据时，在同一个写入批次中删除该条目的署名和待确认请求，要求用户对新数据重新确认。

- 年榜 Worker 在核实同源、年份和年榜凭据后，调用 [handleIdentity](identity.js)，将凭据的 SHA-256 摘要作为第三个参数。该接口沿用年榜的错误处理和限流。
- 主站 Worker 在 `https://modelcost-ai.com/api/year-identity` 调用 [modelCostIdentity](modelcost-identity.js)。第三个参数是无参异步函数，服务端按当前请求的主站 Cookie 查询已有会话，返回 `{user:null}` 或 `{user:{provider:'github',login,expiresAt}}`。会话过期时间支持 Unix 秒、毫秒或 ISO 时间字符串。主站不需要年榜凭据，年榜也不需要 GitHub 令牌。
- 主站仅接受来自 `https://year.modelcost-ai.com` 的预检和 JSON POST。浏览器向主站请求时使用 `credentials: 'include'`，仅设置 `Content-Type: application/json`。请求体最多 512 字节。两个接口均禁止缓存。

## 浏览器操作顺序

1. 向主站发送 `{"action":"status"}`。未登录或会话过期时返回 401。成功时返回 `{login,linked}`，其中 `linked` 表示该用户名是否已在年榜任一条记录上展示。
2. 展示待公开的用户名和年榜数据。用户同意后，向年榜 `POST /api/identity?year=2026`，附带年榜凭据，留空请求体。响应为 `{challenge,expiresAt,entry}`。在提交确认前，逐项核对同一次操作读取的 `entry` 与页面预览，若不同则刷新并重新确认，到期时间为 Unix 毫秒。尚未上榜返回 404，当前记录已有署名返回 409。
3. 向主站发送 `{action:'confirm',login,challenge}`，其中 `login` 是用户刚确认的用户名。主站核对最新会话，写入会话中的实际用户名。成功返回 `{login,linked:true}`。若会话账号变更、确认失效或用户名已用于其他记录，返回 409。刷新状态并让用户重新确认。
4. 原浏览器可向年榜发送空请求体的 `DELETE /api/identity?year=2026`，附带年榜凭据和 `X-Year-Login` 请求头中的当前署名，账号不匹配则返回 409。未署名的待确认请求可省略该头取消。成功返回 `{linked:false}`。失去年榜凭据时，登录同一 GitHub 账号后向主站发送 `{"action":"hide","login":"…"}`，返回 `{login,linked:false}`。两种操作均可重复，完成后刷新榜单。

## 有效期和改名

一次性确认码有效 5 分钟，重新申请会覆盖旧码。浏览器只在内存中传递确认码，避免放进网址和日志。数据库只存确认码的 SHA-256 摘要、过期时间和对应条目的摘要。确认时，在同一事务内检查有效期、限制同名账号只署名一行并清除确认码。每次申请新码会清理已过期的请求。

主站会话仅提供 GitHub 用户名，按大小写不敏感的方式匹配。已公开的用户名不会随 GitHub 改名自动更新。改名前宜先隐藏。若已改名，可凭原年榜凭据取消旧署名，再用新用户名重新确认。改名后若同时丢失原年榜凭据，当前接口无法用新用户名解除旧署名。

## 本地验证

在仓库根目录使用 Node.js 24 运行 `node --test test/identity.test.js`。测试使用内存 SQLite、模拟的 D1 批处理和合成会话，覆盖匿名、改名、并发、过期、撤榜及跨源请求。真实的主站会话查询、浏览器 Cookie 传递和生产 D1 需在部署环境另行验证。
