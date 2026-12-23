/* 导学师 2.0 功能清单数据
   —— 字段：id / group / category(app|tools|admin) / module / name / desc / biz / data / plan / status / entry / refs
   —— status：done 原型已实现 | spec 已定义待开发 | undesigned 未设计待拍板 | later 本期不做
   —— 修改后刷新 features.html 即可；筛选项与计数自动更新。
   —— 版本规范：当前清单版本 v2.0.0；后续需求迭代默认在第三位递增（2.0.0 → 2.0.1），
      仅当明确要求升次版本（如 2.0.0 → 2.1.0）时才调整中间位。 */
window.TUTOR_FEATURES = {
  version: "2.0.0",
  updated: "2026-12-17",
  appHref: "home-app.html",
  adminHref: "http://127.0.0.1:8878/index.html?leaf=content",
  groups: [
    { id: "shell", no: "01", title: "超级爸妈固定壳与入口", subtitle: "APP 固定手机壳、底部 Tab、hash 内部路由与左下角演示状态机", category: "app" },
    { id: "flow", no: "02", title: "导学师进入流程", subtitle: "前置测评 4 题 → 白光与答案回顾 → 定级动画；解锁说明落地页与课程跳转", category: "app" },
    { id: "map", no: "03", title: "学习地图与节点", subtitle: "章节 → 循环 → 学 / 练 / 评节点；顶部栏、横幅、复习本入口、内容卡", category: "app" },
    { id: "tools", no: "04", title: "练节点与工具", subtitle: "已设计：情绪与情境、四方格、宝山探索、ABC 对练；未设计：影响论 / 资源环", category: "tools" },
    { id: "ping", no: "05", title: "评节点与宝箱积分", subtitle: "3 颗星循环测评、结算页宝箱、开箱积分流向与入账", category: "app" },
    { id: "more", no: "06", title: "复习本与积分账户", subtitle: "完整知识星图（章节/循环/节点状态）、学习工具复习目录、积分浮层、补给包、角色切换、返回规则", category: "app" },
    { id: "admin-config", no: "07", title: "后台 · 内容配置", subtitle: "6Q AI 管理端 → 导学师：画布、章节 / 循环 / 节点字段、发布与历史版本", category: "admin" },
    { id: "admin-ping", no: "08", title: "后台 · 练题库与评题库", subtitle: "评节点单选题库 + ABC 对练案例与四组判定维度、合格/不合格关键词", category: "admin" },
    { id: "admin-record", no: "09", title: "后台 · 学习记录与导学档案", subtitle: "学员档案、前置测评记录、章节解锁流水、节点流水、奖励发放记录", category: "admin" },
    { id: "later", no: "10", title: "本期不做 / 后续", subtitle: "明确不进入本期的功能边界，避免被当成缺失功能", category: "app" }
  ],
  features: [
    /* ===================== 01 超级爸妈固定壳与入口 ===================== */
    {
      id: "01-01", group: "shell", category: "app", module: "固定壳",
      name: "APP 固定手机壳与 hash 内部路由",
      desc: [
        "整个超级爸妈 APP 只有同一个固定的 iPhone 外壳：首页与课程页保留底部固定 Tab（首页 / 课程 / 导学师 / 学习 / 我的）。",
        "点底部中间「导学师」相当于打开一个新页面：外框整体位置不动，但隐藏底部固定 Tab 与首页品牌栏，导学师内容区占满壳内；直到退回超级爸妈首页（或课程 Tab）才重新出现底部 Tab。",
        "内部换页只改 hash 路由与壳内内容，不整页跳转、不重排外壳位置；导学师内部页面（地图、工具、评测评）全部在壳内路由区域呈现。",
        "旧页面地址（proto.html / sifang.html / baoshan.html / ping.html / abc.html / emotion/*.html）顶层打开时自动带参跳到对应 hash 路由，不再整页换壳。"
      ],
      biz: [
        "进入 home-app.html → 读取 hash（无 hash 时把旧 ?tab= / ?unlock= 参数转成 hash）→ 渲染首页 / 课程 / 导学师视图。",
        "点底部 Tab 或页内 hash 链接 → 只更新 location.hash → hashchange 只切换视图与内部 iframe src。",
        "切到导学师视图：外层 .q6-frame 加 view-tutor、.q6-screen 加 is-tutor → CSS 隐藏 .q6-top 与 .q6-tabs，iframe 自动撑满余下高度；退回 #/home 或 #/course 时移除对应 class，Tab 恢复，外壳坐标全程不变。",
        "导学师内点工具 / 评 / 返回 → postMessage 让外壳改 hash；浏览器前进后退也按 hash 路由回放。",
        "路由清单：#/home；#/course[?unlock=N]；#/study[?id=]；#/tutor/flow[?screen=hello|quiz][?review=1]；#/tutor/sifang[?review=1]；#/tutor/baoshan[?mountain=room|wiggle|door][?review=1]；#/tutor/abc?ci=&li=&ki=&group=&case=&role=；#/tutor/ping?ci=&li=&ki=&role=；#/tutor/emotion-guide?mode=word|scene[&review=1]；#/tutor/emotion-draw?mode=；#/tutor/emotion-study；#/tutor/emotion。"
      ],
      data: [
        "入口与路由表：super/js/super-app.js（TUTOR_PAGES / parseHash / hashFor / tutorSrcFor）。",
        "会话状态：sessionStorage 的 tutor-map、tutor-quiz、tutor-role、tutor-roles、tutor-points、tutor-demo-to、tutor-ping-return、tutor-review、tutor-emotion-entry / mode / session。",
        "跨层消息：q6-view（回首页 / 去课程）、q6-tutor-route（内部换页）、q6-tutor-state（资格同步）、q6-tutor-qual（改资格）、q6-tutor-restart（从头再走）。",
        "内部工具页桥接：js/tutor-embed.js（TutorEmbed.resolve / go / route，自动拦截 a[href]）；通用嵌入样式 css/tutor-embed.css。"
      ],
      plan: [
        "壳只初始化一次；hashchange 时比较目标 iframe src，仅不同才换 src，避免重复加载。",
        "所有工具页判断 window.self !== window.top → html.embed-root；隐藏工具页自己的手机框、灵动岛、状态栏（css/tutor-embed.css）。",
        "工具页内旧 href / location.href 统一走 TutorEmbed.go → 父壳改 hash；未嵌入时退回普通跳转。",
        "旧入口页 head 内联脚本在顶层打开时执行 location.replace 到新 hash 路由并保留原 query 参数；嵌入模式跳过。"
      ],
      status: "done",
      entry: { label: "APP · 打开原型", href: "home-app.html" },
      refs: ["框架/页面与导航", "08 功能清单与路由标准"]
    },
    {
      id: "01-02", group: "shell", category: "app", module: "固定壳",
      name: "左下角演示状态机（当前用户资格）",
      desc: [
        "固定在浏览器视口左下角的独立卡片，与原型手机壳分开，不贴边、不遮挡原型。",
        "包含「这次资格到」下拉（序章 / 分享会 / 高EQ一阶 / 高EQ二阶 / 亲密关系工作坊 / 亲密关系分享会）和「从头再走」按钮。",
        "下拉切资格按新资格重算学习地图：资格升高时旧章节静默翻开，画面先停在已打开的上一章，再按章节顺序逐章播放慢动画——先 1.1–2.2s 缓动滚动定位到该章并停留 0.6s，再让云雾慢慢散开 4.9s，完成后再去下一章（章间停顿 0.5s）；不清前置测评记录、已学进度与工具记录。「从头再走」才清空本次前置测评与进度并从流程起点重新开始。"
      ],
      biz: [
        "下拉变更 → 写 sessionStorage tutor-demo-to → 若当前在导学师地图则 postMessage q6-tutor-qual；不在导学师路由则写 tutor-demo-qual 并导航 #/tutor/flow，由 proto 初始化消费。",
        "proto 收到 q6-tutor-qual → applyDemoQualification(n)：设 seen/to、重渲染地图、展开到第 n 章、落点并保存 tutor-map；地图展示时回传 q6-tutor-state 同步下拉。",
        "点「从头再走」→ 壳清理 tutor-map / tutor-quiz / tutor-review / tutor-ping-return / tutor-unlock-ci / localStorage tutor-quiz-record 等 → 若在地图区发 q6-tutor-restart；否则导航 #/tutor/flow 重新加载；演示资格保留当前下拉值。"
      ],
      data: [
        "壳层 DOM：#demo-dock、#demo-to、#demo-restart；样式 super/css/demo-dock.css。",
        "状态：sessionStorage tutor-demo-to（选择值）、tutor-map（实际资格与光标）、tutor-demo-qual（待应用值）。",
        "proto 隐藏旧 .desk 面板；内部保留隐藏 select#to 与 state.to / clampTo / CHAPTERS。"
      ],
      plan: [
        "position: fixed; left: 24px; bottom: 24px（小屏 12px），z-index 200，白底圆角卡片，不侵入手机原型区域。",
        "proto 新增 applyDemoQualification、restartFlow 与 message 监听 q6-tutor-qual / q6-tutor-restart。",
        "改资格只重算地图与落点，不删除 localStorage tutor-ping、localStorage tutor-tool-guides、localStorage tutor-quiz-record。"
      ],
      status: "done",
      entry: { label: "APP · 任意页面左下角", href: "home-app.html#/home" },
      refs: ["框架/页面与导航", "08 功能清单与路由标准"]
    },
    {
      id: "01-03", group: "shell", category: "app", module: "超级爸妈首页",
      name: "超级爸妈首页（APP 端复刻）",
      desc: [
        "从 AI 专区超级爸妈 APP 首页移植：顶部 6Q教育官方平台 + 分享家 / 消息中心 / 云客服；搜索框上方「直播 / 首页」双 tab（直播为占位提示「即将开放」）。",
        "内容区：高EQ智慧父母推荐位 + 6Q周边 / 亲子沟通小卡；公告条；10 宫格入口（6Q测评在第 9 格，其余为演示占位）；6Q 教育海报；热门文章 / 热门话题。",
        "底部导航：首页 / 课程 / 中间凸起圆形「导学师」/ 学习 / 我的；顶部 Tab 与底部 Tab 联动固定外壳。"
      ],
      biz: [
        "点击首页 / 课程 / 导学师 → 壳路由 #/home、#/course、#/tutor/flow；进入导学师时隐藏底部固定 Tab，退回首页时恢复。",
        "点直播 / 搜索 / 扫一扫 / 宫格 / 海报等占位控件 → data-stub 统一 toast「即将开放」；点课程卡片等显示演示提示。",
        "点击底部「导学师」圆形凸起入口 → 进入导学师（首次看测评，已做过回地图）。"
      ],
      data: [
        "页面文件：home-app.html（q6-home-view）；样式 super/css/q6-home.css、tokens.css、ios-device.css、app.css。",
        "交互：super/js/home6q.js 处理 data-stub 提示，super/js/device.js 提供 toast。",
        "当前为静态演示数据，无真实接口；测试页内搜索仅提示演示，不发请求。"
      ],
      plan: [
        "固定壳不随首页滚动；首页滚动只发生在 .q6-scroll 内。",
        "「直播」按钮等占位保留 data-stub，不进入路由表；后续接入真实直播页时新增 hash 页面。",
        "顶部标题栏只在首页显示；课程页由 .view-course 隐藏，导学师由 .view-tutor 隐藏并同时隐藏底部固定 Tab，给内部页面完整内容高度。"
      ],
      status: "done",
      entry: { label: "APP · 首页", href: "home-app.html#/home" },
      refs: ["框架/页面与导航", "08 功能清单与路由标准"]
    },
    {
      id: "01-04", group: "shell", category: "app", module: "课程页",
      name: "课程页（按超级爸妈源码复刻）",
      desc: [
        "按前端源码 sixQEducation-mp/pages/tabBar/course 复刻：顶部自定义导航下为 TabContainer 三个分类「线下课程 / 线上课程 / 6Q领袖营」，选中项橙色加粗 + 居中短下划线；页面不使用首页品牌栏。",
        "内容区左右分栏：左侧 ClassifyList 分类栏（全部 / 高EQ智慧父母 / 亲密关系 / 亲子沟通 / 个人成长，选中项加粗并带橙色竖条，相邻项圆角过渡）；右侧为当前分类的课程列表。",
        "线下课程：右侧顶部为二级分类 chips（全部 + 子类）与「筛选」按钮；下方筛选预览胶囊；课程卡片 box-1 含封面（报读课程左上角橙标）、标题、送活动小标、类型标签（家庭红 / 亲子绿 / 个人橙）与卖点标签、红色价格与「N人已学习」；box-2 为期数列表 PlanItem（城市浮层、课程名、导师、起止日期），支持「展开更多期数 / 没有更多期数了 / 暂无期数」。",
        "线上课程：无筛选栏，课程卡封面左下为资源类型标签（视频 / 直播 / 会员 / 专栏 / 训练营），底部显示 免费 或红色售价 + 划线原价，右侧「N人已学习」。6Q领袖营：课程卡含封面、标签（年龄/期数/时长）、价格、学习人数。",
        "筛选抽屉（RightFilter）：从右侧滑出，含开课地区（可展开城市选择：广州/深圳/上海/北京/成都/杭州）、主讲导师（可多选：刘老师/李老师/王老师/陈老师）、开课时间（起止日期）、是否为报读课程（不限/是/否），底部重置 / 确定；确定后按条件过滤课程与期数并生成预览胶囊。",
        "由解锁落地页「前往学习」带 unlock=N 进入时：自动切到线下课程、定位所属分类与二级分类、滚动到对应课程卡片并高亮（橙框 + 「推荐」角标），顶部显示「正在为「章节」准备解锁」提示与「回到导学师 ›」链接；普通进入不带提示与高亮。"
      ],
      biz: [
        "外壳 #/course[?unlock=N] → applyRoute 切 view=course（隐藏 .q6-top，底部 Tab 保留）→ SuperCourse.show(unlockId)。",
        "顶部 tab 切换 → state.topTab 切换并重渲染对应分类栏 + 列表；左侧分类点击：线下按源码逻辑自动选中该分类第一个二级分类（无子类则清空），线上 / 领袖营按一级分类过滤。",
        "线下二级 chips 点击 → state.offline.subId → 过滤课程；「筛选」→ 复制当前筛选到 pending 打开抽屉 → 修改 pending → 确定写回 state.offline.filter 并过滤课程 / 期数，重置清空 pending；筛选条件包括城市、导师（匹配期数 teacherList）、开课时间区间（与期数起止日期判断）、报读课程（signType && signType !== 1）生成预览胶囊（城市 / 导师 / 日期，与源码 screenPreview 一致）。",
        "「展开更多期数」→ planPages[courseId] + 1，每页 2 条；加载完显示「没有更多期数了」；无期数显示「暂无期数」。",
        "点击课程卡 → 演示 toast「进入「课程名」课程详情」；点击期数 → 演示 toast「查看「课程名 · 期次」期次详情」（源码分别跳 /packageA/pages/course/detail/index 与 /packageA/pages/course/plan/detail/index）。"
      ],
      data: [
        "源码参考：pages/tabBar/course/course.{wxml,wxss,js,json}、comp/Offline/Online/LeaderCamp、components/ClassifyList、components/listItem/PlanItem、components/tab/TabContainer、components/RightFilter（1rpx=0.5px 折算）。",
        "原型文件：home-app.html 的 #q6-course-view；样式 super/css/course-page.css；逻辑与演示数据 super/js/super-course.js（SuperCourse.show）。",
        "演示数据字段保持源码字段名：线下课程 goods（id、type、name、cover、tag 2/3/1、labelList、minPrice、buyNum、signType、hasActivityPresent、plans[]）；期数 plan（id、name、cityName、startTime、endTime、unitPrice、teacherList）；线上课程 goslingResourceType 3/4/5/6/25、isFree、minPrice、price；领袖营 labelList、minPrice、buyNum。",
        "源码接口（本原型用本地演示数据）：goods/api/goods/category/product/list、goods/api/goods/product/list、goods/api/product/periods/list；goods/api/goods/category/online/list、goods/api/goods/onlineGoodsList；goods/api/goods/category/camps/list、goods/api/goods/camps/list。",
        "解锁参数：hash ?unlock=N 或 sessionStorage tutor-unlock-ci；UNLOCK_TARGETS 1–5 → 分享会 / 一阶 / 二阶 / 亲密关系工作坊 / 亲密关系分享会，对应线下课程 id：oc-share / oc-eq1 / oc-eq2 / oc-rel-work / oc-rel-share。"
      ],
      plan: [
        "正式版按源码接口接入分类、课程列表与期数分页（pageNo/pageSize），筛选参数保持 cityName / cityCodeList / teacherIdList / startTime / endTime / signTypeLimit；课程卡跳课程详情、期数跳期次详情、城市选择使用独立 CityFilter、导师使用独立搜索弹层。",
        "保持顶部三 tab、左分类右列表、卡片与期数样式与源码一致；课程卡封面可替换为真实 coverImage 地址（当前用本地插画封面占位）。",
        "父壳不显示首页品牌栏（.view-course .q6-top 隐藏），状态栏切换为白色；底部 Tab 保留并高亮「课程」。"
      ],
      status: "done",
      entry: { label: "APP · 课程页", href: "home-app.html#/course" },
      refs: ["框架/页面与导航", "08 功能清单与路由标准"]
    },
    {
      id: "01-05", group: "shell", category: "app", module: "固定壳",
      name: "底部学习 / 我的占位",
      desc: [
        "底部导航保留「学习」「我的」两个 Tab 位置，当前点击统一提示「即将开放」。",
        "不新增独立页面，作为本期不做范围保持框架完整。"
      ],
      biz: [
        "点击学习 / 我的 → 壳内 toast「即将开放」，不切换路由。"
      ],
      data: [
        "home-app.html 中为 button[data-stub]；由 home6q.js 统一绑定提示。"
      ],
      plan: [
        "后续版本再定义学习与我的页面；本期不设计内部，不产生路由。"
      ],
      status: "later",
      entry: { label: "APP · 底部占位", href: "home-app.html#/home" },
      refs: ["框架/本期范围"]
    },

    /* ===================== 02 导学师进入流程 ===================== */
    {
      id: "02-01", group: "flow", category: "app", module: "进入判断",
      name: "导学师入口与首次进入判断",
      desc: [
        "底部中间凸起「导学师」Tab 进入导学师；第一次（没有已完成的前置测评记录）先走引导与 4 题前置测评；已完成过则直接回到学习地图并把光标放到上次位置。",
        "从工具 / 评测评返回同样回到地图；不重播定级动画。"
      ],
      biz: [
        "点导学师 Tab → 壳切 #/tutor/flow → 加载 proto.html 内部页。",
        "proto 初始化：读 sessionStorage tutor-map；若 seen=true → showSettled(normalizeCursor(savedMap))，再执行 consumePingReturn() 与 maybeOpenReviewFromReturn()；若无 → enterTutor()，state.seen=false 时 show('hello')。",
        "URL 参数 screen=hello / screen=quiz 可强制演示对应首屏；review=1 在地图加载后打开复习本。"
      ],
      data: [
        "sessionStorage：tutor-map { seen, to, ci, li, ni, role }、tutor-quiz、tutor-role(s)、tutor-demo-to。",
        "localStorage：tutor-quiz-record（前置测评档案记录，完成时写）。",
        "函数：enterTutor / showSettled / normalizeCursor / consumePingReturn / maybeOpenReviewFromReturn。"
      ],
      plan: [
        "入口在壳层统一，导学师内部页保持无自己的底部 Tab；进入时按存档决定首屏，不重新加载整页。",
        "正式环境：学习档案与资格中心返回最高章节和是否已做前置测评；本地存储改为服务端用户状态。"
      ],
      status: "done",
      entry: { label: "APP · 导学师入口", href: "home-app.html#/tutor/flow" },
      refs: ["框架/页面与导航", "05 前置测评动画"]
    },
    {
      id: "02-02", group: "flow", category: "app", module: "前置测评",
      name: "引导页「先慢慢开始」",
      desc: [
        "第一次进入导学师看到的引导页：Q仔问候动画（Lottie + 静态兜底图）、标题「先慢慢开始」、说明「花两分钟回答 4 个问题。答完不会按分数分班，学习章节按你已经核销的课程打开。」与主按钮「开始」。",
        "左上角返回 / 关闭离开测评，本次不算做完，下次进来重新做。"
      ],
      biz: [
        "点「开始」→ resetQuizUI() → 记录 quizStartedAt → paintQuizStars() → show('quiz') → paintQuiz() 展示第 1 题。",
        "点左上角返回 → 壳收到 q6-view home → 切回首页 Tab；state.seen 保持 false。"
      ],
      data: [
        "DOM：#screen-hello；动画容器 #hello-slot（mountGreet 使用 motion/qzai-greet.json，加载失败显示 qzai-book.png）。",
        "状态：state.seen；quizStartedAt；sessionStorage tutor-demo-to 作为本次资格默认值，回填隐藏 select#to。"
      ],
      plan: [
        "引导页独立 screen，不占新路由；完成后进入 quiz；返回统一走 goApp('home') → postMessage q6-view。",
        "动画使用 lottie-web CDN；无网络时 fallback 静态 Q仔图。"
      ],
      status: "done",
      entry: { label: "APP · 引导页", href: "home-app.html#/tutor/flow?screen=hello" },
      refs: ["05 前置测评动画", "框架/页面与导航"]
    },
    {
      id: "02-03", group: "flow", category: "app", module: "前置测评",
      name: "前置测评 4 题与星空版式",
      desc: [
        "4 道题：① 这次想定下来的目标（文本选填，可跳过）；② 你最想提升的方面（12 个单选）；③ 为了把这件事做好，你愿意投资多少（5 个单选）；④ 接下来能投入多长时间（3 个单选）。",
        "深色星空底 + 闪烁星点 + 斜向光束；顶部「第 N 题 / 共 4 题」与题目；中间白色渐变选项卡（左上角旋转小图标牌，错峰入场）；底部 Q仔动图（qzai-quiz.gif，浮动 + 光晕）。",
        "进度条改为底部 4 颗进度球：一题一颗；未答暗球、当前题脉冲光环、已答金色点亮并弹跳；aria-label 同步「共 4 题，已答 N 题，还剩 N 题」。"
      ],
      biz: [
        "第 1 题：输入文字后点「写好了，下一步」/ 回车提交，或点「说不上来，先跳过这一题」→ 仍计入已答（记空字符串）。",
        "第 2–4 题：点选项立即高亮选中（暖金渐变 + 图标牌弹跳），停留 420ms 后切下一题；进度球点亮。",
        "最后一题点亮第 4 球后停留约 320ms → finishQuiz() 白光转场。"
      ],
      data: [
        "QUIZ 常量（proto.html）：id goal / focus / invest / time、type、title、sub、options、placeholder。",
        "答案对象 quizAnswers {goal,focus,invest,time}；sessionStorage tutor-quiz（本次答案+状态+用时）。",
        "进度球 #q-orbs / .qz-orb.now/.done/.just；CSS 关键帧 qzTwinkle / qzRayGlow / qzTitleIn / qzCardIn / qzIcoPop / qzOrbPulse / qzOrbRing / qzOrbLight。"
      ],
      plan: [
        "paintQuiz / paintQuizInput / paintQuizOptions / answerAndAdvance / paintOrbs 负责渲染与计时；quizBusy 防连点。",
        "题目文案与选项集中在 QUIZ；正式题目改由后台接口下发时字段保持一致。",
        "prefers-reduced-motion 降低动效时长或关闭循环动画。"
      ],
      status: "done",
      entry: { label: "APP · 前置测评", href: "home-app.html#/tutor/flow?screen=quiz" },
      refs: ["05 前置测评动画"]
    },
    {
      id: "02-04", group: "flow", category: "app", module: "前置测评",
      name: "白光转场与答案回顾",
      desc: [
        "答完最后一题：先由中心向外扩散整屏白光（whiteBurst 0.86s，scale .12→1.6）；白光覆盖后后台切到答案回顾页，再白光淡出（whiteFade 0.62s）露出内容。",
        "答案回顾页：小标「前置测评 · 完成」、标题「这就是你这次想先理清的事」、说明文案；4 条答案卡（左侧暖黄竖条，逐张入场）：目标 / 最想提升的方面 / 愿意投资 / 投入时间；未填项显示兜底文案「先不写，边学边找」「还在摸索」「暂时只想先了解」「还没定」。",
        "主按钮「进入导学师」，上方显示「接下来为你打开学习地图」；左上角「×」= 放弃本次测评。"
      ],
      biz: [
        "finishQuiz()：settled 保存答案 → whiteout.burst → 860ms 后 paintSummary + show('summary') + whiteout.fade → 660ms 后清除白层。",
        "点「进入导学师」→ 白光清空 → playRank() 播定级动画；点 × → 清计时器、state.seen=false、resetQuizUI()、回首页 Tab，不写记录。",
        "每次完成才把记录写入 localStorage tutor-quiz-record（仅首次/每次完成都写当前这次）；中途放弃不写。"
      ],
      data: [
        "保存字段：goal、focus、invest、time、status:'已完成'、completedAt:'YYYY-MM-DD HH:mm'、durationSec（quizStartedAt 到完成秒数）。",
        "sessionStorage tutor-quiz（当前会话） + localStorage tutor-quiz-record（导学档案读取）。",
        "白层 #whiteout / .burst / .fade；回顾 #screen-summary / #sm-list / paintSummary()。"
      ],
      plan: [
        "动画时序集中由 later(fn, ms) 管理，返回/关闭时 clearTimers() 防止泄漏。",
        "正式环境完成后上报服务端并保存档案；本地记录只用于原型演示。"
      ],
      status: "done",
      entry: { label: "APP · 答案回顾", href: "home-app.html#/tutor/flow?screen=quiz" },
      refs: ["05 前置测评动画", "07 导学档案"]
    },
    {
      id: "02-05", group: "flow", category: "app", module: "定级",
      name: "定级动画与首次落点",
      desc: [
        "前置测评完成后只播一次定级：先进入 #screen-rank 停留 1400ms（Q仔问候动画 + 「正在为你整理学习章节」）；再切到学习地图，360ms 后从序章到当前最高章逐章完整播放解锁动画：每章先以 1.1–2.2s 缓动滚动定位到该章（scrollToChapter）并停留 0.6s → 再加 .fog.dissolve 让云雾慢慢散开 4.9s（云朵 3.2–4.35s 错峰外飘 + 贴纸弹跳）→ 本章完全散完后再停顿 0.5s 去下一章（playUnlockSequence / revealChapterSlow）。",
        "全部章节散完后才定位到最高章第一个未学节点并弹出结束卡：序章为「先从这里开始」，其它章为「你的学习章节已经准备好了」+ 已打开到哪一章；主按钮「开始学习」滚动聚焦当前节点；右上角「跳过」直接显示散雾点亮结果并出结束卡。",
        "下次再进入不重播定级；新章节资格升高时的阶段升高动画另见 02-06。"
      ],
      biz: [
        "点回顾页「进入导学师」→ playRank()：state.seen=true、保存光标、清 card/sheet、renderMap() → show('rank') → 1400ms 后 show('map')。",
        "地图显示 360ms 后调用 playUnlockSequence(0, state.to, cb)：逐章 revealChapterSlow（先慢慢滚动定位 + 停留，再云雾消散，单章 4.9s 完全散完后才进入下一章，章间停顿 0.5s）；全部完成后 cb 调 placeCurrent(state.to) + showSheet()。",
        "「跳过」→ revealTo(state.to,true) + 清计时器 + show('map') + showSheet()；「开始学习」→ focusCurrent() 滚到当前节点。"
      ],
      data: [
        "state.to 来自演示资格 select#to（默认 0）；CHAPTERS 由角色路线生成；state.seen 持久化在 tutor-map.seen。",
        "函数：playRank / playUnlockSequence / revealChapterSlow / scrollToChapter / openChapter / hopSticker / showSheet / focusCurrent / later / clearTimers；REVEAL_STEP={scroll:1100, hold:600, fog:4900, gap:500}。",
        "CSS：.land.open/.settled、.fog.dissolve（勿与积分浮层 .lift 混用）、@keyframes veil/part/hop。"
      ],
      plan: [
        "current 资格来源正式版改为学习档案 + 资格中心；演示里用左下角状态机与 select#to。",
        "定时器集中在 timers 数组，返回/切资格/重走时 clearTimers。",
        "节点卡槽位与顺序来自 CHAPTERS；后台发布后替换固定演示数据。"
      ],
      status: "done",
      entry: { label: "APP · 学习地图", href: "home-app.html#/tutor/flow" },
      refs: ["03 定级动画", "框架/动画", "框架/阶段与解锁"]
    },
    {
      id: "02-06", group: "flow", category: "app", module: "解锁",
      name: "章节解锁动画（阶段升高）",
      desc: [
        "已定义规则：资格变高、再次进入首页时播这一段（不播定级）；已打开章节不盖雾不重播；从下一章起到新的最高章，先散雾再逐个点亮节点，然后弹窗「恭喜完成（阶段名）的学习，学习章节解锁啦」+「去学习」按钮；一次进来满足多章只播一段，直接到最高章；中途返回/跳过不重播。",
        "当前原型未单独实现阶段升高弹窗与流程，演示时用左下角状态机修改资格 → applyDemoQualification：旧章节静默翻开、画面停在已打开的上一章，再按顺序逐章慢慢滚动定位 + 云雾消散展开新解锁章节（与定级共用 playUnlockSequence 慢节奏）。"
      ],
      biz: [
        "正式流程：进入导学师 → 对比学习档案最高章与上次已播最高章 → 若升高且本段未播 → 播放 unlock 动画并置已播标记 → 弹恭喜卡片 → 点「去学习」定位新最高章第一个未学节点。",
        "中断（返回）→ 记已播，不重播；下次正常进地图。"
      ],
      data: [
        "需要：学习档案最高章、资格中心核销结果、上次已播最高章、节点完成进度。",
        "原型占位：tutor-demo-to / tutor-map.to + CHAPTERS。",
        "相关文案模板见 02 阶段升高动画。"
      ],
      plan: [
        "在 proto.html 增加 stage-up 状态与弹窗组件；复用 openChapter 的散雾/贴纸动画与 placeCurrent 落点。",
        "与定级共用地图动画但独立入口与已播记录；正式记录写服务端用户状态。"
      ],
      status: "spec",
      entry: { label: "APP · 学习地图（演示替代）", href: "home-app.html#/tutor/flow" },
      refs: ["02 阶段升高动画", "框架/阶段与解锁", "框架/动画"]
    },
    {
      id: "02-07", group: "flow", category: "app", module: "解锁",
      name: "解锁说明落地页与课程跳转",
      desc: [
        "当前章之后紧邻的下一章在迷雾上有「解锁」按钮；点击不上分散雾，而是从底部上浮落地页：顶部小标「本章还没在导学师打开」、章名、解锁说明（lead）以及 3 条会务核销步骤；询问「要去课程页了解并报名，完成核销后自动解锁吗？」。",
        "落地页按钮「前往学习」→ 壳课程 Tab 并高亮对应课程；「下次再说」/点遮罩/× 关闭回地图。",
        "演示里学员角色按章节 1–5 用专属课程文案；导师/天使角色用通用核销说明。真实环境资格中心核销成功后自动开章。"
      ],
      biz: [
        "点迷雾上 .unlock → press 按压 160ms → openUnlockLanding(ci)：写 unlockTarget，填 #unlock-title / #unlock-lead / #unlock-list，显示 mask+sheet 并加 .show。",
        "点「前往学习」→ goSuperCourse(ci)：closeUnlockLanding + 写 sessionStorage tutor-unlock-ci + notifyApp('course', target) 或回退 location.hash #/course?unlock=N。",
        "点「下次再说」/关闭/遮罩 → closeUnlockLanding()：移除 .show，320ms 后 hidden。"
      ],
      data: [
        "UNLOCK_STUDENT（proto 与 super-app 各一份同文案）：1 分享会 : 6Q 分享会；2 一阶；3 二阶；4 亲密关系工作坊；5 亲密关系分享会（product/lead/lines）。",
        "unlockChapterInfo(ci) fallback；sessionStorage tutor-unlock-ci；unlockTarget。",
        "DOM：#unlock-mask、#unlock-sheet、#unlock-title、#unlock-lead、#unlock-list、#unlock-go、#unlock-later、#unlock-close。"
      ],
      plan: [
        "底部 sheet 的 transition transform .36s；按钮使用统一 press 点击动画。",
        "落地页只是引导，不直接解锁；正式核销回调后由服务端更新资格/开章。",
        "壳课程页按 unlock 参数高亮课程；真实报名链接后续接课程商品/报读页。"
      ],
      status: "done",
      entry: { label: "APP · 地图点「解锁」", href: "home-app.html#/tutor/flow" },
      refs: ["框架/阶段与解锁", "框架/地图与节点"]
    },

    /* ===================== 03 学习地图与节点 ===================== */
    {
      id: "03-01", group: "map", category: "app", module: "地图",
      name: "章节 / 循环 / 节点地图渲染",
      desc: [
        "地图按章节自上而下排列 6 章：序章、分享会、一阶《高EQ智慧父母》、二阶《高EQ智慧父母》、亲密关系工作坊、亲密关系分享会；每章有独立底色/配色（land-0..5）、插画贴纸、天空与路径、迷雾遮罩。",
        "章节内分多个循环：序章 3、分享会 6、一阶 17（分 3 模块 6/6/5）、二阶 6、亲密关系工作坊 5、亲密关系分享会 5。每个循环内部结构一致：学·直播 → 练·四方格 → 学·短视频 → 练·宝山探索 → 学·线上课程 → 练·情绪词 → 练·情绪场景 → 练·ABC对练 → 评·测评（共 9 节点）。",
        "循环头：圆形石头（未到=锁，当前=编号如 1-1，完成=对勾）+ 循环名称；节点沿折线路径左右交错排列，路径只画到该循环最后一个节点，不再连到下一循环。"
      ],
      biz: [
        "进入地图或切资格/重走 → renderMap() 生成全部章节/循环/节点/路线/迷雾 DOM → placeCursor / revealTo 设置打开与节点状态。",
        "滚动地图 → onMapScroll 节流 → syncBanner() 更新顶部横幅（第 x 章，第 y 循环 + 当前循环名）。",
        "切角色 / 演示资格 → CHAPTERS = buildChapters(role) → 重新渲染地图并恢复各角色存档光标。"
      ],
      data: [
        "RAW_STUDENT / RAW_MENTOR / RAW_ANGEL → buildChapters(role)：{name,note,meta,modules,art,loops:[{code,name,nodes}]}；loopNodes() 返回 9 个固定节点（含练·ABC对练，评·测评 ki=8）。",
        "节点对象：{cls:'xue'|'lian'|'ping', kind:'学'|'练'|'评', sub, note, go, practice}。",
        "DOM：.land[data-block] / .loop[data-ci][data-li] / .spot[data-ci][data-li][data-ki] / .road SVG / .fog。"
      ],
      plan: [
        "纯 DOM + SVG；每章 6 个主题变量；迷雾为蓝白薄雾底 + 按章节实际高度逐排铺排的立体云朵（paintFogClouds，含伪元素云团与柔和投影）；解锁时加 .fog.dissolve：整层 3.8–4.4s 渐变模糊放大、各朵云错峰 3.2–4.35s（延迟最多 0.75s）缓慢向外飘散，单章约 4.9s 完全散完后才切下一章。",
        "正式版章节/循环/节点与说明来自已发布配置接口，替换固定 RAW 数据；地图渲染与状态函数保持不变。"
      ],
      status: "done",
      entry: { label: "APP · 学习地图", href: "home-app.html#/tutor/flow" },
      refs: ["框架/地图与节点", "框架/后台结构"]
    },
    {
      id: "03-02", group: "map", category: "app", module: "顶部栏",
      name: "地图顶部栏：头像 / 角色 / 积分 / 章节横幅",
      desc: [
        "顶部第一行：头像圆标靠左；角色胶囊（三张 Q仔形象轮播 morph 动画 + 数量角标 3，点击下浮角色切换面板）与积分胶囊（6Q 金币 + 当前积分，点击上浮积分整页浮层）靠右贴边，与头像分开。",
        "第二行章节横幅：随滚动显示「第 x 章，第 y 循环」与当前循环名，右侧笔记本图标打开复习本；横幅颜色随章节切换；点击横幅主体滚回当前循环。",
        "平时不展示学习力/等级。"
      ],
      biz: [
        "滚动地图 → syncBanner() 找最近循环 → paintBanner(ci,li,open) 更新 kicker/名称/配色（.chap-banner.b0..b5.locked）。",
        "点角色胶囊 → openRole() 显示 .role-dim 遮罩 + .role-pop 下浮面板；点角色 → switchRole；点遮罩关闭。",
        "点积分胶囊 → paintPoints() + openLift('points-lift')；点笔记本 → openReview(bannerCi,null)。"
      ],
      data: [
        "roleId（sessionStorage tutor-role 默认 student）；tutor-roles 保存角色各自进度。",
        "pointBalance()/paintPoints(n)：sessionStorage tutor-points 默认 25；同步节点 #points-count / #lift-points / #task-points / #pack-remain。",
        "DOM：#role-hub / #points-hub / .chap-banner / #banner-main / #banner-book / #review。"
      ],
      plan: [
        "顶部栏固定定位在地图上方；横幅随滚动仅换内容不重排地图。",
        "角色切换演示三套内容；正式版四种身份同一套五个阶段路线，见本期范围/待办。"
      ],
      status: "done",
      entry: { label: "APP · 学习地图", href: "home-app.html#/tutor/flow" },
      refs: ["框架/地图与节点", "框架/本期范围"]
    },
    {
      id: "03-03", group: "map", category: "app", module: "内容卡",
      name: "节点三态与内容卡",
      desc: [
        "节点三态：当前未学（呼吸环 + 呼吸浮动）、已学过（右下角 ✓，可再学）、未解锁（置灰锁，内容卡按钮灰色「未解锁」不能开始）。",
        "点击节点在节点下展开贴附气泡卡，显示节点说明和按钮：学→「开始学习」，练→「开始练习」，评→「开始测评」；评已通过显示「再测一次」；锁定显示「未解锁」。一次只开一张；点空白/再点节点关闭；打开时地图可滚动卡片跟随；点开始先播 160ms 按压动画，关闭卡片再执行去向。",
        "节点卡片外观为当前演示样式；正式版要求能分清三种状态（见待办节点样式重做）。"
      ],
      biz: [
        "点 .spot → openCard(spot)：校验章节已解锁；若已打开则关闭；锁定判断 locked = .locked && !.past；设置 pill 文案；加 .open + scrollIntoView。",
        "点 .pill → press()：若 locked 直接返回；否则按类型处理（学/评/练）；closeCard 先收起。",
        "学/评通过：移除 .now，加 .done/.lit；若有 next → placeCursor(next) + saveCursor(next) + 滚到 next；否则保存当前光标。练：保存 next 后调 routeTool。"
      ],
      data: [
        "状态由 placeCursor(ci,li,ni) 按光标比较设置：past / done+lit / lit+now / locked；.spot.open 与 .bubble。",
        "当前光标：tutor-map {ci,li,ni}；nextCursor(ci,li,ki)。",
        "评节点：.ping-stars + localStorage tutor-ping；按钮文案由 k.go 与 pingBestStars 决定。"
      ],
      plan: [
        "卡片为节点内绝对定位气泡 + ::before 小三角；已点击按钮 press 160ms。",
        "正式版：学节点真实跳转、线上课程完成口径待定；节点外观重做人同时保持三态。"
      ],
      status: "done",
      entry: { label: "APP · 学习地图节点", href: "home-app.html#/tutor/flow" },
      refs: ["框架/地图与节点", "06 评节点与宝箱动画"]
    },
    {
      id: "03-04", group: "map", category: "app", module: "角色",
      name: "角色切换与进度隔离",
      desc: [
        "顶部角色切换弹层展示学员 / 导师 / 传播天使三个角色卡（Q仔三种形态图标）；当前角色有描边高亮；点击角色后切换整套章节内容与配色。",
        "每个角色独立保存学习进度（当前章节/循环/节点）。"
      ],
      biz: [
        "点角色 hub → openRole()；点 .role-card[data-role] → switchRole(id)：切 roleId、重算 CHAPTERS、读取 tutor-roles[id]（无则默认）→ showSettled → toast「已换成「x」的学习内容」。",
        "切换时写 tutor-role 与 tutor-roles；返回后保持。"
      ],
      data: [
        "ROLE_LABEL {student:'学员', mentor:'导师', angel:'传播天使'}；ROLE_ARTS 6 张插画按章节轮换；RAW_BY_ROLE。",
        "sessionStorage tutor-role、tutor-roles、tutor-map。"
      ],
      plan: [
        "当前为演示版角色差异路线；正式版按本期范围：四身份同一套学员路线，角色切换能力后续再做。",
        "角色图标为 Q仔三形态素材；morph 动画为 CSS keyframes。"
      ],
      status: "done",
      entry: { label: "APP · 地图切换角色", href: "home-app.html#/tutor/flow" },
      refs: ["框架/本期范围", "框架/地图与节点"]
    },
    {
      id: "03-05", group: "map", category: "app", module: "学节点",
      name: "学节点（直播 / 短视频 / 线上课程）",
      desc: [
        "学节点分三种子类型：直播、短视频、线上课程（每循环 ki=0/2/4）。点击内容卡「开始学习」先弹出**温馨提醒页**告知将前往【直播间 / 短视频 / 线上课程名称】学习；确认后跳转，取消则留在原地。",
        "完成指标改为按行为自动判定（返回按钮只返回，不再直接算学完）：后台每个学节点可开启 / 不开启「按观看秒数」配置（不设固定秒数）。不开启：直播进入直播间即算学完、短视频进入播放页并开始播放即算学完、线上课程进入对应产品学习详情页即算学完；开启：按累计有效观看秒数达标才算学完（仅页面在前台且播放中计时，直播 / 短视频 / 线上课程通用）。",
        "线上课程：后台改为**选择一个线上课程商品**（不再是专栏/产品）；未拥有该商品对应产品资格 → 进入课程商品详情页（不完成节点）；拥有资格 → 进入对应产品的学习详情页（复刻超级爸妈 APP 底部「学习」Tab → 线上课程学习详情页）。",
        "返回学习地图写 sessionStorage tutor-learn-return（done 标记）；达标才点亮节点并推进光标；未达标提示「本次还没达到学完要求…」且不推进，可再进入继续累计。"
      ],
      biz: [
        "点学 xue → press → closeCard → routeLearn(ci,li,ki) → openLearnReminder 展示目标名称与学完条件 → 确认 routeLearnDirect：直播 #/tutor/live；短视频 #/tutor/short-video；线上课程按资格 postMessage q6-view study（mode=online|product）→ home-app #/study；返回时 consumeLearnReturn 依据 done 判断是否完成。",
        "直播 / 短视频 / 学习详情页用 LearnData.getRule(role:ci-li-ki) 读取秒数开关：未开启自动 completeNode；开启则每秒前置可见时 addWatched(1)，达到阈值自动完成并回写 localStorage tutor-learn-progress-v1；页面展示学完条件/已观看秒数/已学完状态。",
        "学习 Tab：home-app 底部「学习」→ #/study；学习详情页复刻课程封面、状态卡（学习中/进度条/有效期）、目录课时、去学习与返回；未拥有资格展示商品详情页并可「立即购买（演示开通）」切换为学习详情页。"
      ],
      data: [
        "后台列表：直播 → live/live/room/list；短视频 → video/short/video/list；线上课程商品 → goods/api/goods/onlineGoodsList（content-admin.js，维度：商品ID/线上课程商品/关联课程产品/课程类型/状态）；学节点抽屉含「完成指标」开关 f-learn-sec-on 与秒数输入 f-learn-sec。",
        "学员端 learn-data.js：getRule/setRule（localStorage tutor-learn-rules-v1，默认 {secondsEnabled:false}）、getProgress/isCompleted/completeNode/addWatched（localStorage tutor-learn-progress-v1）、hasOnlineQual（localStorage tutor-online-owned-v1，默认 88001 已拥有）；live.html / short-video.html / super/js/study-online.js（学习 Tab、学习详情、商品详情）/ study-online.css。"
      ],
      plan: [
        "正式版：后台发布节点完成指标与线上课程商品绑定；直播/短视频/线上课程播放器上报真实播放进度与有效时长；资格来自资格中心订单核销；完成记录入导学档案学习记录。"
      ],
      status: "done",
      entry: { label: "APP · 学节点（直播间）", href: "home-app.html#/tutor/live?id=10021" },
      refs: ["框架/地图与节点", "框架/后台结构", "框架/待办"]
    },
    {
      id: "03-06", group: "map", category: "app", module: "循环",
      name: "循环推进与解锁下一循环",
      desc: [
        "循环是章节与节点之间的一层；同一循环内节点从左到右连，同一章节内循环从上到下连。未走到节点未解锁，不能越过。",
        "每循环最后一个节点是评（测评）；通过评且还有下一节点/下一循环时，光标推进；通过循环末尾评节点即解锁下一循环（下一循环由锁变为当前）。",
        "规则：整章学完，或用户已处在更高阶段时，已学过的节点可以反复学，不再卡顺序。"
      ],
      biz: [
        "点当前节点按钮完成（学/评通过）→ nextCursor → placeCursor + saveCursor → 更新 .loop done/now/locked 与节点 .done/.lit/.now/.locked。",
        "测评通过返回地图 consumePingReturn：若地图光标仍在评节点 → nextCursor 推进；无下一节点则停在原地并保存。",
        "测评未通过（0 星）：不推进、不点亮，停留评节点。"
      ],
      data: [
        "光标归一化 normalizeCursor；nextCursor 跨节点/跨循环/跨章；tutor-map {ci,li,ni}；tutor-ping-return 一次性回传。",
        "循环状态类 .loop.done / .now / .locked；节点状态类 .past / .done / .lit / .now / .locked。"
      ],
      plan: [
        "当前完成进度以本地 sessionStorage 演示为主；正式要接用户学习进度表与后台节点配置。",
        "整章反复学规则（不卡顺序）待与进度表一起实现；当前地图按光标仍保持线性。"
      ],
      status: "done",
      entry: { label: "APP · 学习地图循环", href: "home-app.html#/tutor/flow" },
      refs: ["框架/地图与节点", "06 评节点与宝箱动画"]
    },
    {
      id: "03-07", group: "map", category: "app", module: "评节点整合",
      name: "评节点地图集成与常驻星星",
      desc: [
        "评节点图标正上方常驻 3 颗小星：未通过全灰；通过后按历史最佳点亮 1–3 颗金星；不随气泡开合变化。",
        "内容卡按钮：通过后「再测一次」，未通过「开始测评」，锁定「未解锁」。通过评节点后地图节点点亮（✓），光标推进到下一节点/下一循环；同角色节点历史最佳不倒退。"
      ],
      biz: [
        "点击地图评节点内容卡按钮 → goTutorRoute('#/tutor/ping?ci=&li=&ki=&role=') → 壳切路由。",
        "从评测评返回（leave）→ 写 sessionStorage tutor-ping-return → 路由回 #/tutor/flow → proto consumePingReturn()：刷新星星、toast 结果、若通过则推进光标；未通过保持。",
        "测评页点「回到导学师」/左上角首页也走同一返回。"
      ],
      data: [
        "localStorage tutor-ping 键 `${role}:${ci}-${li}-${ki}`：{ci,li,ki,bestStars,passed,attempts,lastCorrect,lastTotal,accuracy,lastStars,startedAt,lastCompletedAt,reward}。",
        "pingBestStars(), paintPingStars(), consumePingReturn()；sessionStorage tutor-ping-return。"
      ],
      plan: [
        "renderMap 后调用 paintPingStars；返回处理后再次刷新；星星是 ★ 字符 + CSS 金色。",
        "正式版评节点成绩与奖励以服务端为准；原型 localStorage 便于连续演示。"
      ],
      status: "done",
      entry: { label: "APP · 地图评节点星星", href: "home-app.html#/tutor/flow" },
      refs: ["06 评节点与宝箱动画"]
    },

    /* ===================== 04 练节点与工具 ===================== */
    {
      id: "04-01", group: "tools", category: "tools", module: "练入口",
      name: "练节点入口与工具分发",
      desc: [
        "练节点内容卡按钮「开始练习」；每个练节点在后台配置工具类型（当前演示每个循环固定：四方格 + 宝山探索 + 情绪词 + 情绪场景 + ABC对练）。",
        "点击前先保存下一个节点光标（若有），再按工具跳转到固定壳内对应 hash 路由；工具完成后回地图停在对应节点。",
        "宝山探索三座山按循环轮换：mountain = (ci + li) % 3 → room / wiggle / door；情绪词/情绪场景在节点配置时就定好抽词还是抽场景，进练习不再问。"
      ],
      biz: [
        "地图练节点 .pill 点击 → press → closeCard → saveCursor(next || current) → routeTool(practice, ci, li)。",
        "routeTool：sifang→#/tutor/sifang；baoshan→#/tutor/baoshan?mountain=...；abc→#/tutor/abc?ci=&li=&ki=&role=；word/scene：已看完引导→#/tutor/emotion-draw?mode=...（或已导学词先设置 entry/mode），未看过→#/tutor/emotion-guide?mode=...。",
        "工具页返回地图：TutorEmbed.go('proto.html?from=practice') → 壳回 #/tutor/flow → proto 按 tutor-map 恢复下落点。"
      ],
      data: [
        "loopNodes() 的 practice 字段：sifang / baoshan / word / scene / abc；TOOL_ORDER = ['sifang','baoshan','word','scene']；TOOL_DEFS 名称与图片。",
        "TutorGuides.isDone(tool) 读取 localStorage tutor-tool-guides；BAOSHAN_MOUNTAINS 常量。",
        "后台 canvas.js 节点类型=练 → 工具 dropdown（情绪词/四方格/ABC对练/挖宝山）；选 ABC对练 时显示练习组 + 案例下拉（来自练题库 ABC_ADMIN），后续新增影响论/资源环。"
      ],
      plan: [
        "所有工具页保留独立 HTML 便于单页调试，但统一经 TutorEmbed 在固定壳内路由，不再整页跳转。",
        "新增工具：加 route key → 页面嵌入壳（window.self !== window.top 时加 embed-root）→ 工具页内返回走 TutorEmbed。"
      ],
      status: "done",
      entry: { label: "APP · 练节点入口", href: "home-app.html#/tutor/flow" },
      refs: ["框架/地图与节点", "工具/00 目录"]
    },
    {
      id: "04-02", group: "tools", category: "tools", module: "情绪与情境",
      name: "工具 · 情绪与情境（情绪词 / 情绪场景）",
      desc: [
        "定义：抽选一张情绪词，或抽选一个场景。抽到词→把这个词学清楚；抽到场景→从选项里选出一个贴这场情景的词；一次只抽一张，不打分、不排名。",
        "版式：3 步教学引导页（emotion-guide.html，首次进入或回顾时先看）→ 抽卡页「抽一张情绪词 / 抽选情绪场景」：喜/怒/哀/惧四套牌选一套，底部牌堆拖一张进框 → 点「开始学习 / 开始认这个场面」进入 Q仔陪练页（emotion-study.html）：学词展示意思、倾向、强度、身体信号、例句、场面；认场面先读场景再选最贴的词，不贴可再选。",
        "页面上不显示免费额度、积分和补给包；返回回学习地图，停在刚才的练节点。"
      ],
      biz: [
        "地图练节点 word/scene → 未看引导 → #/tutor/emotion-guide?mode=word|scene → 3 步引导看完 → TutorGuides.markDone('word'|'scene') + sessionStorage tutor-emotion-entry=1 / tutor-emotion-mode=mode → #/tutor/emotion-draw?mode=...",
        "抽卡页：选花色→拖牌进框→点开始陪练 → 写 tutor-emotion-session {mode,id,suit,relation,paid:true,at} → #/tutor/emotion-study。",
        "陪练页：按 session 读词条；认场面答对/答错/「说说我的情况」按钮选项；结束点「回到学习地图」→ 路由回 #/tutor/flow。",
        "回顾模式：review=1 时引导页看完「回顾完成，返回复习本」→ #/tutor/flow?review=1。"
      ],
      data: [
        "当前原型数据：emotion/data/emotion-deck.json（本地词表/题组，fetch('data/emotion-deck.json?v=36')）与 emotion/js/emotion.js；生产接口（Obsidian 已定义）：/api/emotion/deck?mode=word|scene[&suit=...]、/api/emotion/ask → 智能体 /api/v1/open/agents/{id}/chat；本体 emotion_word v2（228 词、228 场景、912 场景选项、894 释义选项，喜68/怒33/哀82/惧45）。",
        "状态：sessionStorage tutor-emotion-entry / tutor-emotion-mode / tutor-emotion-session；localStorage tutor-tool-guides（引导收录）；hash 路由 #/tutor/emotion-guide|emotion-draw|emotion-study。",
        "页面：emotion/emotion-guide.html（引导/回顾）、emotion-draw.html（抽卡）、emotion-study.html（陪练）、emotion.html（旧接待页占位，会跳回引导）。"
      ],
      plan: [
        "工具页加载时检测 window.self !== window.top 加 embed-root，用 css/tutor-embed.css 隐藏自身 iOS 外壳与状态栏；js/tutor-embed.js 接管内部 a[href] 与 location 跳转。",
        "当前原型离线读本地 JSON；生产接同源代理 /api/emotion/deck 与 /ask，密钥只在服务端；连不上回退本地词库并说明没连上。",
        "要写回导学师的字段（模式、词编号、选了哪一项/说了哪一句、本节点是否完成）尚未接，需补充接口。"
      ],
      status: "done",
      entry: { label: "APP · 情绪词引导", href: "home-app.html#/tutor/emotion-guide?mode=word" },
      refs: ["工具/01 情绪与情境"]
    },
    {
      id: "04-03", group: "tools", category: "tools", module: "四方格",
      name: "工具 · 四方格",
      desc: [
        "四区定义：亲子和谐区（右上绿）、子女困惑区（左上蓝）、父母困惑区（右下黄）、亲子冲突区（左下红）；两轴为子女行为接纳线与父母行为接纳线。",
        "进入后首次用带教鞭 Q仔动图 + 气泡讲四区（每区「谁开心、谁不爽 + 这一区怎么做」）；讲完记入本次/复习本，再进直接做题。",
        "练习：左上进度 1/3，右上三颗心（整场最多错 3 次）；上方场景图 + 一句话；下方固定 2×2 四方格选项（位置配色固定，题目只换题干与场景），点一区再确认；答对区跳动 + 绿条反馈，答错扣心 + 红条说明正确区；三道题完成通关或 0 心失败。结果页用带翅膀 Q仔 / 失败图 + 继续 / 再练一次。"
      ],
      biz: [
        "地图练节点 → #/tutor/sifang → enter()：已看引导直接 showQuiz()，否则 showTeach() 4 区讲解。",
        "teach 完成 → sessionStorage tutor-sifang-intro=1 + TutorGuides.markDone('sifang')；若 review=1 → TutorEmbed.go('proto.html?from=practice&review=1') 回复习本；否则 startQuiz()。",
        "每题：点 zone 选中 → 点「确认」→ 若命中 q.zone：zone.good + 进度条推进；否则 zone.bad + 显示正确区 + lives-1 + paintHearts；lives=0 → finish(false)，否则 qi 前进；完成三道 → finish(true)。",
        "结果页「继续」：通过 → TutorEmbed.go('proto.html?from=practice') 回地图；失败 → leaveEnd + showTeach() 回讲解；「再练一次」→ leaveEnd + startQuiz()。"
      ],
      data: [
        "题库 assets/sifang/questions.json：zones 四区字典 + questions（code/stem/pic/zone/right/wrong）；表结构见 assets/sifang/schema.sql（sifang_zone / sifang_question / tutor_node_sifang）。",
        "演示三题；题目数即进度分母；错误上限 lives=3；状态变量 phase/step/qi/lives/picked/locked/reviewMode。",
        "localStorage tutor-tool-guides；sessionStorage tutor-sifang-intro；sessionStorage tutor-review。"
      ],
      plan: [
        "fetch 题库后 applyBank 覆盖 zones/questions；后台练节点工具选「四方格」时按 SIFANG_BANK 勾选并排序（原型已实现，正式接题库接口）。",
        "保持 4 区位置/颜色固定，不新增第五区；选项由题目×4区生成；不检查答案前不给提示。",
        "完成信号与节点进度写回导学师待接（目前返回地图只靠光标存档）。"
      ],
      status: "done",
      entry: { label: "APP · 四方格", href: "home-app.html#/tutor/sifang" },
      refs: ["工具/02 四方格", "工具/02 四方格资产"]
    },
    {
      id: "04-04", group: "tools", category: "tools", module: "宝山探索",
      name: "工具 · 宝山探索",
      desc: [
        "六层模型：行为·客观 / 感受·丰富 / 观点·三赢 / 期待·合理 / 渴望·满足 / 自我生命力·绽放；四步只练第一步「进得去」，其余三步只在讲解中点明。",
        "首次进入由带教鞭 Q仔逐层讲六层（讲到哪层哪条线亮）+ 六步完成后进入练习；讲完记录，再进直接挖。",
        "练习：固定六问沿六层向下，每层选一个判断；感受层不判唯一答案（选中的须是情绪词而非评判），其余五层有明确标准；答对雾散+对勾向下延伸；答错轻抖+气泡说明标准；三颗心用完失败；三座场景 room（推开门看见房间）/ wiggle（写作业扭来扭去）/ door（关门写作业）由 mountain 参数切换。完成后「黑笔挖宝笔记」合上，停在进得去；可回首页、再挖一次或再看讲解。"
      ],
      biz: [
        "地图练节点 → #/tutor/baoshan?mountain=room|wiggle|door → fetch 对应 JSON → enter()：已看引导/会话标记 → showDig(false)，否则 showTeach()。",
        "teach 完成 → sessionStorage tutor-baoshan-intro=1 + TutorGuides.markDone('baoshan')；review=1 → 回 #/tutor/flow?review=1；否则 showDig(true)。",
        "答题：点选项；正确 → 标 ok + 记录 lines + paint 雾散/对勾 + dig-go 显示继续/看挖宝笔记；错误 → lives-1、paintHearts、抖动、显示 why；lives=0 → showEnd(false)。",
        "结束：home-go 成功 → TutorEmbed.go('proto.html?from=practice')；失败 → showTeach()；again → showDig(false)；review → showTeach() 再看讲解。"
      ],
      data: [
        "场景文件 assets/baoshan/room.json、wiggle.json、door.json（bank.layers：六层题干/选项/ok/why/line/okLine）；MOUNTAIN_FILES 映射；后台选题字段文档定义为场景/引爆点/六层题干/选项/答案/答错句（尚未接勾选）。",
        "状态：lives=3、digAt、cleared、locked、endOk、reviewMode；sessionStorage tutor-baoshan-intro、tutor-review；localStorage tutor-tool-guides。",
        "路由参数 mountain；地图练节点轮换 (ci+li)%3。"
      ],
      plan: [
        "界面为山体 SVG + 等高线逐层点亮 + Q仔气泡；首次讲解与练习共用同一座山。",
        "嵌入壳用 css/tutor-embed.css 与 js/tutor-embed.js；返回/回顾经 TutorEmbed。",
        "后台勾选场景/题目后续接；后续三步（出得来、转到位、新成长）不在本期。"
      ],
      status: "done",
      entry: { label: "APP · 宝山探索", href: "home-app.html#/tutor/baoshan?mountain=room" },
      refs: ["工具/03 宝山探索"]
    },
    {
      id: "04-05", group: "tools", category: "tools", module: "影响论/资源环",
      name: "工具 · 影响论 / 资源环（未设计）",
      desc: [
        "规划中的练节点工具：用影响论 / 资源环帮助学员梳理一件事的影响面与可调用资源；目前 Obsidian 工具目录状态为「还没对」，仅列入清单。",
        "已知边界：属于练节点工具、从练节点「开始练习」进入、完成后回学习地图，沿用工具不打分不排名的基调；具体定义、交互与判定尚未对稿。"
      ],
      biz: [
        "待拍板：工具定义与学习目标（影响分析 / 资源盘点 / 行动计划）。",
        "建议草案：练前 1–2 屏用 Q仔气泡讲清「影响论 / 资源环」；用 1 个真实事件练习——写事件 → 列出受影响的人/事 → 盘一圈可用资源 → 输出一张影响/资源环小结；可回看、可重做；结束回地图。",
        "待定：是否多题、是否打分、是否接智能体、是否收录复习本、是否支持复盘。"
      ],
      data: [
        "待定：后台工具下拉当前为「情绪词 / 四方格 / ABC对练 / 挖宝山」，还没有「影响论/资源环」选项（canvas.js 需补）。",
        "建议：工具 key = impact，路由 #/tutor/impact，后台配置题目/资产结构，完成信号写回导学师节点进度。"
      ],
      plan: [
        "建议草案：新建 impact.html（首次引导 + 练习 + 小结），嵌入固定壳（embed-root + TutorEmbed）；后台画布工具下拉补「影响论/资源环」并加配置字段；待产品拍板后实现，不提前写成已确认规则。"
      ],
      status: "undesigned",
      entry: { label: "待设计（暂无入口）" },
      refs: ["工具/00 目录", "框架/待办"]
    },
    {
      id: "04-06", group: "tools", category: "tools", module: "ABC 对练",
      name: "工具 · ABC 对练（角色接力 + 模拟语音 + 判定扣心）",
      desc: [
        "来源：《秋香需要资料.docx》五、ABC 对练（5.1 四组练习标准 / 5.2 案例 12 道 / 5.3 改写规范 / 5.4 自评清单）。四组练习技术：聆听四步 / 一致性表达 / 吵架暂停 / 辅导对练；每组有可观察的判定维度（合格标准 / 不合格表现）。",
        "每个练节点绑定 1 组练习技术 + 1 道案例；进入先看本组判定维度说明，然后 A 表达方 → B 聆听方 → C 观察评判方接力各发言 1 次，共 3 幕。A 以案例当事人身份说事实 + 情绪（至少说出情绪词）；B 用本组技术回应；C 不再点选句子，直接语音点评：提到自己在第二幕说过的内容 + 理由命中本组判定维度。",
        "血量规则：进入节点满血 3 颗心；每次发言判「不准确」扣 1 颗心；扣到 0 立即结束、本次不通过，可「再测一次」恢复 3 颗心重开同一道案例（从 A 重演）；剩 1–3 颗心完成三幕即通过。通过不发宝箱/积分，结算展示剩余心数与三幕评语。",
        "版式为沉浸式语音舞台（参考语音对话模板，不用传统对话气泡）：深青夜色小院背景（暖灯、窗影、星点、飘叶）+ 顶部返回圆钮 / 计时胶囊 / 右侧三颗心 + 顶部小字「ABC 对练 · 组名」；舞台中央放大 Q仔 形象（当前统一用 Q仔 哭脸 GIF assets/abc/qzai-cry.gif）承载说话角色，带暖色光晕、漂浮泪滴与「Q仔 · 说话人」名牌；下方居中显示案例原话字幕；再往下是字幕式记录区（深色半透明字幕条，非左右聊天气泡）：**每幕只展示当幕**——换幕清空 `#chat`，`#role-tip` 仅写本幕任务（不堆积三幕说明），当幕用户发言流式上屏（角色小徽标 +「你 · 角色 · …」+ 逐字字幕）；判定结果不再堆在字幕区，改为独立弹窗告知（先显示「正在思考你的话…」spinner，再显示 ✓ 准确 / ✕ 不准确、原因、命中维度、扣心说明与「继续下一幕 / 知道了，继续 / 查看结果」按钮；不准确时先给原因，约 1.15s 后扣 1 颗心并更新弹窗与顶栏心数，点按钮后才进入下一幕）；底部居中声波（作答时变金色加速）、三枚大按钮：左「键盘」切换文字输入、中「语音作答」橙色圆钮、右「踩雷」演示扣心。Q仔 在听 / 思考时只轻微左右倾听摆动（不放大不改尺寸），判定准确点头、不准确垂头。判定标准：按本组判定维度判二值（准确 / 不准确）。发言判不准确时先展示「正在思考你的话 → 不符合标准的原因」，最后才扣 1 颗心。原型语音为模拟流式（点击麦克风把示范回答逐字流进字幕）；另有「踩雷」与「键盘」便于演示。"
      ],
      biz: [
        "地图练节点 abc → #/tutor/abc?ci=&li=&ki=&role=（可带 ?group=listen4|consistent|pause|counsel&case=ABC-xx）→ AbcData.configFor() 取本节点练习组 + 案例 → intro 说明页展示本组维度 → 开始对练。",
        "每幕：幕布提示角色 → `#role-tip` 只展示本幕要做的事 → 语音/键盘作答 → 模拟语音听写（约 620ms）→ 文字逐字流式上屏（约 30ms/字）→ 独立判定弹窗先「正在思考你的话…」→ 展示 ✓/✕、原因、命中维度与继续按钮；不准确先给原因（约 1150ms）再扣 1 心并更新弹窗与顶栏心数，点按钮后进下一幕（beginRole 清空字幕区，不跨幕堆积）→ 若 0 心立即 finish(false)，否则第三幕后 finish(true)。",
        "C 幕：取消点选关键句与观察面板，直接语音/键盘作答。judgeC 先校发言是否提及用户在第二幕说过的话（mentionsB：原句片段或关键词二元组重合），再校理由是否命中本组判定维度、结论是否与 B 实际判定一致。", 
        "结算：写 localStorage tutor-abc[role:ci-li-ki]（passed / lastHearts / bestHearts / attempts / rounds）与 tutor-abc-records 最近 30 条；底栏「继续学习」→ 补齐 tutor-map 落点并 TutorEmbed.go('proto.html?from=practice') 回导学师学习地图；「再测一次」同案例恢复 3 心从 A 重演。"
      ],
      data: [
        "abc-data.js：GROUPS（4 组判定维度 / B 合格关键词 / B 不合格关键词 / C 观察关键词 / 示范模板）、CASES（12 道：说话人、情境原话、场景、所属格、练习技术、默认组、情绪词、事实关键词、A 标准/踩雷答法）、judgeA/judgeB/locateKey/mentionsB/judgeC、demoText(which, groupId, caseId, bResult, bText)、configFor。",
        "路由：工具 key = abc；super-app.js TUTOR_PAGES.abc、tutor-embed.js 解析 abc.html、abc.html 顶层自动跳 home-app.html#/tutor/abc。",
        "状态：hearts=3、rounds[]（role/ok/reason/hits）、bResult（sentences/keyIndex）、bText（第二幕用户原话）；localStorage tutor-abc / tutor-abc-records；sessionStorage tutor-abc-return。",
        "判定规则：A=事实 + 至少一个情绪词；B=命中本组合格关键词且不命中不合格关键词（一致性表达另判「我+感受」及行为/影响线索）；C=发言提及第二幕说过的内容 + 理由命中本组维度关键词且结论与 B 实际结果一致。正式版把本组维度与合格标准交模型判定（后台练题库可配）。"
      ],
      plan: [
        "正式版：语音接 ASR（Web Speech / 端上语音）→ 流式转写；模型按后台「练题库」的练习组判定维度 + 案例上下文判准确/不准确并给出理由；扣心与结果上报学习记录 / 导学档案。",
        "后台 6Q AI → 导学师 → 练题库 维护 12 道案例、四组判定维度、合格/不合格关键词；内容配置练节点选 ABC对练 时选练习组 + 案例，发布校验必填。",
        "节点完成写回导学师进度（当前原型返回地图由光标存档推进）；暂不做宝箱/积分与复习本教学引导。"
      ],
      status: "done",
      entry: { label: "APP · ABC 对练", href: "home-app.html#/tutor/abc" },
      refs: ["工具/04 ABC对练", "工具/00 目录"]
    },

    /* ===================== 05 评节点与宝箱积分 ===================== */
    {
      id: "05-01", group: "ping", category: "app", module: "评测评",
      name: "评 · 作答页（3 颗星血量）",
      desc: [
        "暖色主题；顶部左侧「‹ 首页」、中间「循环测评」、右侧常驻积分账户胶囊（6Q 金币 + 当前余额）。",
        "HUD：左「第 N/M 题」，右 3 颗星（当前剩余血量；答错亮星变灰并播放碎裂动画）。题目大字 + 2–6 个白色选项卡片（字母键 A–F）；点选项立即判定对错：选对绿勾 + 停留 560ms 进下一题；选错红叉抖动 + 高亮正确项 + 扣 1 星 + 停留 980ms 进下一题；扣到 0 颗立即结束（1150ms 后结算）；无解析。",
        "全部为单选题；答完全部题且剩 1–3 颗星即通过（解锁下一循环）；0 星不通过；点首页离开写返回结果回地图。"
      ],
      biz: [
        "地图评节点 → #/tutor/ping?ci=&li=&ki=&role= → PingData.configFor(role,ci,li,ki) 取本节点启用题目与奖励积分 → resetQuizUI() 第 1 题。",
        "pick(index)：判定 index===q.answer；禁用所有选项；对→correct+1、btn.good、advanceLater(560)；错→btn.bad、正确项 good、其余 dim、stars-1、paintHudStars(lostIdx 140ms)、若 stars<=0 advanceLater(1150) 否则 advanceLater(980)。",
        "advanceLater：若 stars<=0 或 qi+1>=totalQ → finish()；否则 qi+1 → paintQuestion()。",
        "点「‹ 首页」/结算页「继续学习」→ leave(passedNow) 补 tutor-map 落点、写 sessionStorage tutor-ping-return 并 TutorEmbed.go('proto.html?from=practice') 回导学师学习地图；「再测一次」重置 3 星重答。"
      ],
      data: [
        "题目来源：ping-data.js 的 PingData.bank（5 道演示题）+ NODE_PRESETS（演示节点配置 questionIds/reward；默认 5 题/10 分）+ configFor()；正式由后台「评题库」+ 节点抽屉勾选与满血奖励积分下发。",
        "状态：state {qi,stars:3,correct,locked,phase,finished,reward,bestStars}；记录 localStorage tutor-ping[role:ci-li-ki]。",
        "CSS/关键帧：optIn、optGood、optBad、starBreak；HUD #count、#hud-stars、#opts。"
      ],
      plan: [
        "页面 ping.html 内聚，通过 TutorEmbed 嵌入固定壳；题目由配置注入，不写死在 UI。",
        "保持单选即时判定、每题 2–6 选项、1 正确答案、无解析、3 星固定。",
        "正式版评题库数据走接口；得分/星数/奖励记录服务端校验并落库。"
      ],
      status: "done",
      entry: { label: "APP · 评测评", href: "home-app.html#/tutor/ping?ci=0&li=0&ki=7&role=student" },
      refs: ["06 评节点与宝箱动画"]
    },
    {
      id: "05-02", group: "ping", category: "app", module: "评结算",
      name: "评 · 结算页与宝箱落下",
      desc: [
        "答完全部或扣光都进入同一个结算页：顶部积分账户胶囊；大号三颗星（金色=本次剩余，灰=扣掉，依次弹入）；标题/副文案按状态：满血首次「满血通关！」、已领后再次满血「再次满血通关」、已开未领提示再点一下、1–2 星「通过啦！扣了 N 颗星…」、0 星「本次未通过」；正确率胶囊「答对 x / y 题 · 正确率 z%」。",
        "宝箱区：从上方弹落到位的宝箱（chestDrop 0.95s）；满血且未发过奖→关闭态 GIF + 暖金光晕呼吸 + 浮动，提示「点击宝箱打开，里面有 N 积分」；扣过血或 0 星→关闭态降饱和锁定，提示「满血通关才可打开」；已发过奖且已入账或重复满血→直接开启态 GIF 静态不可点，顶部「已入账 +N 积分」、下方「奖励已领取 · 无法重复领取」。",
        "底部按钮：「继续学习」→ 回导学师学习地图并回传本次结果；「再测一次」→ 重置 3 星从第 1 题重做。锁定宝箱点击 → 弹窗「只有满血通关才可打开哦，是否要再测一次」+「再测一次」「继续学习」。"
      ],
      biz: [
        "finish()：passedNow = stars>0；读 prev = localStorage tutor-ping[key]；bestStars = max(prev.bestStars, passedNow?stars:0)；若 stars===3 且还没有 reward.issued → 创建 reward{issued:true,issuedAt,opened:false,openedAt:null,claimed:false,claimedAt:null,amount:rewardAmount}；attempts+1、lastCorrect/lastTotal/accuracy/lastStars、lastCompletedAt；写回 localStorage；renderResult()。",
        "宝箱点击分支：reward.issued && reward.opened && !reward.claimed → claimReward()；reward.issued && !reward.opened → openChest()；reward.claimed → 无反应；否则（未满血/无奖励）→ openModal()。",
        "弹窗：再测一次 → closeModal()+resetQuiz()；继续学习 → closeModal()+leave(passedNow)；点遮罩关闭弹窗留在结算页。",
        "已通过评节点再次测评失败：bestStars 不倒退（max），地图仍点亮；重复满血通关不发第二次奖励（reward 已存在）。"
      ],
      data: [
        "记录字段：bestStars / passed / attempts / lastCorrect / lastTotal / accuracy / lastStars / startedAt / lastCompletedAt / reward{issued,issuedAt,opened,openedAt,claimed,claimedAt,amount}。",
        "素材：assets/ping/chest-closed.gif（437×387，9 帧 360ms，透明底）、chest-open.gif（446×395，9 帧 320ms，透明底）。",
        "CSS：#chest-zone.is-ready/.is-open/.is-locked/.is-claimed、chestDrop/chestFloat/chestGlow/chestOpenPop、#retry-mask/.modal。"
      ],
      plan: [
        "宝箱三态由 reward 字段驱动；发奖幂等：只认首次满血，replay 不新建 reward。",
        "「可否反复学习」不影响奖励发放；重做刷新星数但不重复发分。",
        "正式环境由服务端判定满分与发奖，本地逻辑作为交互原型。"
      ],
      status: "done",
      entry: { label: "APP · 评结算", href: "home-app.html#/tutor/ping?ci=0&li=0&ki=7&role=student" },
      refs: ["06 评节点与宝箱动画"]
    },
    {
      id: "05-03", group: "ping", category: "app", module: "评积分",
      name: "评 · 积分流向账户与入账",
      desc: [
        "满血宝箱打开后，宝箱上方弹出「+N 积分」金色胶囊；再点一次宝箱：从宝箱中心飞出 12 枚金币沿二次贝塞尔弧线飞向右上角积分账户胶囊（起点随机抖动、每枚延迟 36ms、飞行 620–840ms、到达前淡出）。",
        "同时账户余额数字从旧值滚动增加到新值（860ms，easeOutCubic 递增）；完成后账户胶囊 accBump 弹跳 + 金色光环；宝箱锁定不可点，顶部胶囊变「已入账 +N 积分」，下方提示「奖励已领取 · 无法重复领取」。",
        "积分账户与地图顶部积分共用同一余额（演示 sessionStorage tutor-points 默认 25）；回地图后顶部积分同步为新值。"
      ],
      biz: [
        "第一次点宝箱（opened=false）→ openChest()：reward.opened=true + openedAt；切 chest-open.gif；pop「+N 积分」；提示再点一下领取；写 tutor-ping。",
        "第二次点宝箱（opened && !claimed）→ claimReward()：before=getPoints()、after=before+reward.amount；flyCoins(from 宝箱中心,to 积分胶囊,12)；余额滚动数字；setPoints(after)；reward.claimed=true + claimedAt；820ms 后 UI 变已领取、title 更新为「满血通关！宝箱里的积分已经收进账户…」。",
        "已领取/重复通关时 chest-btn disabled，不再触发任何领取。"
      ],
      data: [
        "余额：sessionStorage tutor-points；奖励数量 reward.amount 来自节点配置（PingData nodePresets reward，默认 10，后台 1–999）。",
        "飞币：.fly-layer / .coin（Web Animations API animate(frames)，完成后 remove；prefers-reduced-motion 不生成金币）。",
        "DOM：#account-pill / #account-num / #chest-pop / #chest-tag / #res-title / #res-sub。"
      ],
      plan: [
        "余额滚动用 requestAnimationFrame + easeOutCubic；与 setPoints 同步落 storage。",
        "正式版再点领取时调用积分账户入账接口并写奖励发放记录（发放时间 vs 入账时间），失败可提示重试。",
        "金币动画纯前端装饰；减少动态降级不阻断领取逻辑。"
      ],
      status: "done",
      entry: { label: "APP · 评宝箱积分", href: "home-app.html#/tutor/ping?ci=0&li=0&ki=7&role=student" },
      refs: ["06 评节点与宝箱动画"]
    },

    /* ===================== 06 复习本与积分账户 ===================== */
    {
      id: "06-01", group: "more", category: "app", module: "复习本",
      name: "复习本 · 知识星图（完整章节 / 循环 / 节点）",
      desc: [
        "从地图顶部横幅右侧笔记本进入（#review，深蓝星空底 + 闪烁星点 + 星云光晕）。星图方式展示知识图谱，但去掉循环节点下方的工具小图标（工具回顾整合到右上角「学习工具复习」）。",
        "一次性完整呈现全部章节 → 循环 → 节点，不需要点击才展开：每个章节是一颗带光晕/闪光十字的主星（当前章节蓝色脉冲光环、已解锁金色、未解锁灰色虚线环），下方标「第 x 章 · 章名 · 状态胶囊」；每个循环是一颗星，按左右两列错落沿星座曲线排布，连线由章节主星放射 + 循环间星座路径组成；状态分已学过（金）/ 当前（蓝白脉冲）/ 未解锁（灰虚线）。",
        "每个循环星外圈环绕 9 颗小星代表本循环 9 个节点（学/练/评：已学过金、当前蓝亮、未解锁灰）；共 6 章 42 循环 378 节点全部可见。顶部图例（已学过 / 当前 / 未解锁 + 环上小星说明）与副标题统计（x 章 · y 循环 · z 节点 · 已解锁 n 章）。"
      ],
      biz: [
        "openReview(ci,mod) → 显示 #review → renderReview() → paintReviewSky() 铺闪烁星点 + 一次性渲染全部章节主星与循环星（loopStateOf + nodeStateOf 判定状态）→ 计算位置与 SVG 星线 → 滚动到当前循环星。",
        "点循环星（非未解锁）→ jumpToLoop(ci,li)：关闭复习本、滚到该循环、加 .seek 动效 1.7s、toast；未解锁循环按钮禁用不可点。",
        "点右上角 #rv-tools-btn → openToolBook() 打开 #rv-tb-mask 目录（列出已学过工具可点回顾、未学过置灰）；点 .rv-tb-item → openToolReview(tid)：存 sessionStorage tutor-review + TutorEmbed 路由到工具回顾（review=1），完成后回 #/tutor/flow?review=1 重新打开复习本。"
      ],
      data: [
        "状态：#review / #rv-sky / #rv-scroll / #rv-map / #rv-lines / #rv-nodes / .rv-ch-node(.on/.locked/.now-ch) / .rv-loop-node(.done/.now/.locked) / .rv-nd(.done/.now/.locked) / #rv-tools-btn / #rv-tb-mask / #rv-tb-list / .rv-tb-item；reviewState{ci,mod}；tutor-review；tutor-map；TutorGuides.isDone(tool)；toolDoneCount()；nodeStateOf()；paintReviewSky()。",
        "工具配置 tool-guides.js DEFS（img/review 路径）与 TOOL_ORDER；localStorage tutor-tool-guides。"
      ],
      plan: [
        "DOM 绝对定位 + SVG 连线（renderReview 一次性按容器宽度计算全部坐标与星线）；闪烁星点 CSS 动画；星线 SVG path（章节主星放射 + 循环间星座曲线）。",
        "正式版复习本状态读用户学习记录；新增工具需同步 DEFS 与 order。"
      ],
      status: "done",
      entry: { label: "APP · 复习本", href: "home-app.html#/tutor/flow?review=1" },
      refs: ["框架/地图与节点"]
    },
    {
      id: "06-02", group: "more", category: "app", module: "教学引导收录",
      name: "工具教学引导收录与回顾",
      desc: [
        "每个练工具第一次看完教学引导会记录到复习本（TutorGuides.markDone）；复习本右上角「学习工具复习」目录展示已学过工具，点进去可重新回顾引导页面；回顾只刷新 last 时间不重复记。",
        "四方格、宝山探索：在页内首次进入讲完记录；情绪词、情绪场景：先在 emotion-guide.html 看完引导记录。"
      ],
      biz: [
        "工具引导最后一屏完成 → TutorGuides.markDone(id)：写 localStorage tutor-tool-guides[id]={done:true,first,last}，同时兼容 sessionStorage tutor-sifang-intro / tutor-baoshan-intro=1。",
        "复习本右上角按钮 #rv-tools-btn（计数 n/4）→ openToolBook() 打开 #rv-tb-mask 目录：已学过工具显示「回顾」可点，未学过置灰标「未学习」；计数由 TutorGuides.isDone(tid) 决定。",
        "回顾模式 review=1：看完讲解不重新记录（或只刷新时间），返回 #/tutor/flow?review=1 让复习本重新打开。"
      ],
      data: [
        "localStorage tutor-tool-guides：{sifang:{done,first,last}, baoshan, word, scene}；sessionStorage tutor-sifang-intro / tutor-baoshan-intro；sessionStorage tutor-review。",
        "tool-guides.js 暴露 TutorGuides{defs, order, isDone, markDone, doneList, reset}。"
      ],
      plan: [
        "跨页面同源 localStorage 记录；正式环境替换为服务端学习记录；工具页 review=1 完成回调统一走 TutorEmbed。"
      ],
      status: "done",
      entry: { label: "APP · 复习本 / 工具引导", href: "home-app.html#/tutor/flow?review=1" },
      refs: ["框架/地图与节点", "工具/00 目录"]
    },
    {
      id: "06-03", group: "more", category: "app", module: "积分",
      name: "积分浮层与获取方式",
      desc: [
        "点地图顶部积分胶囊 → 从底部上浮整页白色浮层：当前可用积分大数字；「可以获取积分的方式」两项：积分补给包（购买后积分马上到账，档位和 AI 专区补给包一样）与做积分任务（去积分首页看任务）。",
        "积分任务浮层：标题「积分」+「我的 6Q 积分」余额 + 说明「和 AI 专区共用同一份积分」；任务列表每日签到 / 每日一答 / 邀请好友均为「敬请期待」占位。"
      ],
      biz: [
        "点 #points-hub → closeRole() + paintPoints() + openLift('points-lift')；点返回 → closeLift('points-lift')（360ms 过渡后 hidden）。",
        "点「积分补给包」→ openPack()；点「做积分任务」→ paintPoints() + openLift('tasks-lift')；点任务返回 → closeLift('tasks-lift')。"
      ],
      data: [
        "paintPoints(n)：sessionStorage tutor-points（默认 25），同步 #points-count / #lift-points / #task-points / #pack-remain。",
        "DOM：#points-lift（.lift.show）、#tasks-lift、#way-pack、#way-task；CSS .lift 从 translateY(104%) 滑入。"
      ],
      plan: [
        "正式版积分账户与 AI 专区共用；余额从服务端读取，任务后续接积分任务系统。",
        "当前演示存 sessionStorage，仅用于原型闭环。"
      ],
      status: "done",
      entry: { label: "APP · 地图积分胶囊", href: "home-app.html#/tutor/flow" },
      refs: ["06 评节点与宝箱动画", "框架/结构图"]
    },
    {
      id: "06-04", group: "more", category: "app", module: "积分",
      name: "补给包档位与支付（演示）",
      desc: [
        "补给包浮层：标题「补给包 只赠积分」、当前可用积分、提示条「补给包只赠送 6Q 积分，可以反复购买」；三档：60 积分 ¥99（最划算）、20 积分 ¥39.9（最多人选）、6 积分 ¥19.9；备注「返还的积分直接进账户，不能抵扣购买金额；补给包本身也不打折」与合法说明「演示到账，不产生真实订单。档位与 AI 专区补给包一致」。",
        "点档位切换选中（.plan.is-on），点「确认并支付」立即到账演示。"
      ],
      biz: [
        "openPack() → paintPoints() + paintPlans() → 显示 #pack-mask/#pack；点 .plan — packIndex 更新 + 重绘选中。",
        "点「确认并支付」→ paintPoints(pointBalance()+plan.points) + closePack() + toast「已到账 N 积分」。",
        "点 × / 遮罩 → closePack()。"
      ],
      data: [
        "PACKS = [{points:60,price:'¥99',badge:'最划算'}, {points:20,price:'¥39.9',badge:'最多人选'}, {points:6,price:'¥19.9',badge:''}]；packIndex；sessionStorage tutor-points。",
        "DOM：#pack-mask、#pack、#pack-close、#plan-row、#pack-pay、#pack-remain。"
      ],
      plan: [
        "正式版走真实支付（与 AI 专区一致）并写订单/积分流水；档位以后台配置为准；当前原型为演示到账。"
      ],
      status: "done",
      entry: { label: "APP · 积分 → 补给包", href: "home-app.html#/tutor/flow" },
      refs: ["06 评节点与宝箱动画", "框架/结构图"]
    },
    {
      id: "06-05", group: "more", category: "app", module: "通用",
      name: "按钮点击动画",
      desc: [
        "所有可按下按钮共用统一按压动效：按下时略缩小（.96）再回到原样，约 160ms；不另做风格反馈。",
        "覆盖：内容卡开始学习/练习/测评、未解锁、去查看、下次再说、迷雾上的解锁、地图节点等；未解锁按钮只播按压不离开页面。"
      ],
      biz: [
        "press(btn, fn)：添加 .pressed → 160ms 后移除 → 执行 fn()。",
        "锁定按钮点击也先 press 再判断并 return。"
      ],
      data: [
        "CSS .pressable / .pressed 变换；proto.html 各按钮 class=\"pressable\" 或 .pill.pressable。"
      ],
      plan: [
        "统一类名 .pressable + JS press()；新增按钮沿用，不单独写动画。"
      ],
      status: "done",
      entry: { label: "APP · 任意页面", href: "home-app.html#/home" },
      refs: ["04 按钮点击动画", "框架/动画"]
    },
    {
      id: "06-06", group: "more", category: "app", module: "通用",
      name: "返回与中断落点规则",
      desc: [
        "地图左上角返回 → 壳首页 Tab；内容卡/说明页/工具/评测评返回 → 地图；课程页从解锁来 → 回地图，否则回首页 Tab。",
        "前置测评中返回/× → 放弃本次（不算做完）回超级爸妈；定级/地图中返回 → 回超级爸妈；放到一半返回后下次不重播定级。",
        "从直播间、短视频、课程页、商品页、报读页返回 → 地图，不回到说明页，也不自动打开内容卡。"
      ],
      biz: [
        "壳层：导学师内部页面点左上返回/关闭/首页由 proto 调 goApp('home') → postMessage q6-view → 壳 #/home；工具/评页面右上/左上返回走 TutorEmbed.go('proto.html?from=practice')。",
        "proto back 按钮：explain → map；rank → 回首页（取消计时器）；quiz/hello/summary → state.seen=false + resetQuizUI + goApp home；其余 → goApp home。",
        "工具返回后由 tutor-map 恢复光标落点；评测评返回由 tutor-ping-return 推进或保持。"
      ],
      data: [
        "state.screen；clearTimers；sessionStorage tutor-map、tutor-ping-return、tutor-unlock-ci；hash 路由。",
        "落点规则见 Obsidian 页面与导航、地图与节点。"
      ],
      plan: [
        "统一返回逻辑集中处理，保证不会从工具/测评误落到课程或首页。",
        "正式版返回学习记录保持同样的落点规则。"
      ],
      status: "done",
      entry: { label: "APP · 返回规则", href: "home-app.html#/home" },
      refs: ["框架/页面与导航", "框架/地图与节点"]
    },

    /* ===================== 07 后台内容配置 ===================== */
    {
      id: "07-01", group: "admin-config", category: "admin", module: "后台壳",
      name: "统一 6Q 管理端与 6Q AI 系统入口",
      desc: [
        "在统一 6Q 管理端复刻中，顶部系统页签新增「6Q AI」（位于 6Q业务 右侧）；切到 6Q AI 后左侧菜单顶部为「导学师」与「AI专区」两组。",
        "6Q AI → 导学师 → 内容配置 / 练题库 / 评题库 / 学习记录；6Q AI → AI专区 → 工具管理 / 积分规则 / 补给包 / 消耗返还 / 订单管理 / 情绪词数据源（只读）。6Q业务 保留原有菜单（导学师已移走）。",
        "默认落在 6Q AI → AI专区 → 工具管理；顶部切系统页签时记忆各系统上次停留页面；支持深链 ?leaf=content / ping-bank / learning-record / ai-tools 等。"
      ],
      biz: [
        "打开 index.html → SYSTEMS 渲染顶部页签；点 6Q AI → 左侧展开两组菜单 → 点叶子 page = pageKey(parent,name) → render()。",
        "点顶部其他系统 → 保存 systemLastPage[旧系统] → 切 systemName → 恢复或默认落地页（6Q AI 默认 ai-tools）；6Q业务 默认第一菜单。",
        "URL ?leaf=... → applyQueryRoute 设置 systemName=6Q AI 与对应 page（ai-overview 兼容落到 ai-tools）。"
      ],
      data: [
        "canvas.js：SYSTEMS（6Q业务 / 6Q AI / 直播 / 排课管理…）、pageKey、defaultPageForSystem、systemLastPage、menuOpen；ai-admin.js 暴露 AI_ADMIN_PAGES；tutor-admin.js 暴露 renderPingBankPage / renderLearningRecordPage。",
        "页面文件：sixQEducation-admin-replica/index.html、canvas.js、tutor-admin.js、ai-admin.js；无后端。"
      ],
      plan: [
        "正式实现按同一菜单结构在现有后台加路由与组件（Vue + ant-design-vue）；页面权限沿用现有后台；本原型内切页与 localStorage 仅演示。"
      ],
      status: "done",
      entry: { label: "后台 · 6Q AI", href: "http://127.0.0.1:8878/index.html" },
      refs: ["框架/后台结构", "框架/结构图"]
    },
    {
      id: "07-02", group: "admin-config", category: "admin", module: "内容配置",
      name: "内容配置画布（章节 / 循环 / 节点）",
      desc: [
        "Dify 风格自由画布（点阵背景）：章节框可拖动、高度随内容自动撑开；章节里放循环框，循环里放节点卡（学=蓝 / 练=绿 / 评=橙）。",
        "画布可平移：空白处按住左键拖动、按住空格拖动或鼠标中键拖动，滚轮也可平移；画布世界尺寸为可视区域 2 倍（WORLD_SCALE=2，至少 2×board），画布右上角「复位视图」回到左上角。",
        "配置抽屉宽度收窄到 440px（最大 40vw），可点右上角「收起配置 / 展开配置」切换显示；收起后画布占满宽度，不再遮挡半个画布。",
        "左侧添加按钮（章节、循环、学/练/评）；章节底部加号在该章新增循环并接到末尾；循环后加号加节点；节点只能和同一循环里的节点相连、循环只能连同一章节里的循环；连线只表示先后，单链不分叉。",
        "选中章节/循环/节点后：按 Enter / Delete / Backspace 删除，或点选中容器右上角红色 × 删除（配置抽屉不放删除按钮）；第一个章节在有其他章节时允许删除，下一章自动接替为第一章；只剩一个章节时不可删。画布底部常驻操作提示。画布右上角「发布更新」「历史版本」。"
      ],
      biz: [
        "添加节点/章节/循环 → 自动计算位置并连线（addNode/addPart/addChapter）；拖拽（startDrag）允许章节上下左右拖动、循环/节点在所属框内；连线端点 connect() 校验同循环/同章节与一入一出。",
        "平移：view{w} 偏移 + plane transform；syncWorld() 计算 world 尺寸 = max(board×2, 内容包围盒 + 360)；clampView() 限制边界；鼠标按住空白/空格/中键拖动、滚轮平移；pointOnPlane 按 translate 后的 plane rect 计算世界坐标。",
        "选中 → 右侧 panelHtml 渲染字段；bindPanel 绑定输入；输入即更新内存对象并重绘（不落库）。",
        "发布更新 → problems() 校验（链完整、必填、四方格选题、评节点选题与积分范围）→ 通过才生成版本；历史版本可查看、恢复草稿、退出历史。"
      ],
      data: [
        "内存模型 canvas.js：chapters[{id,name,unlock,productId,x,first}]、parts[{id,chapterId,name}]、nodes[{id,chapterId,partId,type,learnKind,targetId,targetName,tool,questionIds,pingQuestionIds,pingReward,desc,repeat}]、edges/partEdges/chapterEdges。",
        "mock 数据源：LEARN_SOURCES（直播间 live/live/room/list、线上课程 goods/online/product/list、短视频 video/short/video/list）、COURSE_OPTIONS、SIFANG_BANK；评题库来自 tutor-admin.js PING_BANK（localStorage tutor-admin-ping-bank-v1）。",
        "versions[]（内存快照，capture/restoreState）；无后端持久化。"
      ],
      plan: [
        "当前原型静态复刻已实现画布交互与字段；正式接入后台 API 做配置 CRUD、发布版本落库、已有模块列表接口；画布交互保留 Dify 方式，其余按 Ant Design。"
      ],
      status: "done",
      entry: { label: "后台 · 内容配置", href: "http://127.0.0.1:8878/index.html?leaf=content" },
      refs: ["框架/后台结构", "框架/结构图"]
    },
    {
      id: "07-03", group: "admin-config", category: "admin", module: "章节",
      name: "章节配置字段",
      desc: [
        "字段：章节名称（必填）；解锁条件（无要求 / 课程，默认课程）；课程产品 ID（解锁条件=课程时单选，从课程产品列表选；首章固定无要求不可改）。",
        "章节在画布可上下左右拖动；高度随内部循环/节点撑开，不能从外面改高度；选中后按 Enter 或点右上角 × 可删，第一个章节删除后下一章自动接替为第一章（至少保留一个章节）；章节说明富文本字段见 07-04。"
      ],
      biz: [
        "选中章节 → 抽屉显示名称、解锁条件、产品选择器；修改即更新 chapters 对象与画布标题。",
        "发布校验：章节名称非空；非首章且解锁=课程时产品 ID 必填（错误文案「X 还没选课程产品」）；章节链要连成一条线。"
      ],
      data: [
        "chapters[] 字段：id、name、unlock('none'|'course')、productId、x、first；COURSE_OPTIONS = 分享会 P-10086 / 一阶 P-20001 / 二阶 P-20002 / 亲密关系工作坊 P-30001。",
        "正式语义：任意一期产品会务核销即解锁该章；序章不挂产品。"
      ],
      plan: [
        "正式数据库表：章节表 + 产品关联；C 端解锁判断由资格中心/订单核销驱动；本原型未接真实产品列表接口。"
      ],
      status: "done",
      entry: { label: "后台 · 内容配置 → 章节", href: "http://127.0.0.1:8878/index.html?leaf=content" },
      refs: ["框架/后台结构", "框架/阶段与解锁"]
    },
    {
      id: "07-04", group: "admin-config", category: "admin", module: "章节",
      name: "章节说明富文本（待补）",
      desc: [
        "规格定义：章节需有「说明」富文本字段，学员端解锁说明页按章展示（当前落地页文案由前端 UNLOCK_STUDENT 占位演示）。",
        "原型现状：章节抽屉目前只有名称 / 解锁条件 / 产品，尚未加入说明富文本编辑器与保存。"
      ],
      biz: [
        "规格流程：编辑章节说明 → 发布 → 学员端解锁落地页读取该章说明渲染（lead + 步骤/正文）。",
        "当前原型：解锁落地页使用 UNLOCK_STUDENT 固定文案 1–5 章，导师/天使角色回退通用文案。"
      ],
      data: [
        "待补：章节字段 description/richText；落地页 #unlock-lead / #unlock-list 改由配置读取；原型目前无字段。"
      ],
      plan: [
        "在章节对象和抽屉加富文本字段（如 TinyMCE/UEditor 或后台已有富文本组件），发布校验非首章是否必填按业务定；C 端替换固定文案。"
      ],
      status: "spec",
      entry: { label: "后台 · 内容配置 → 章节", href: "http://127.0.0.1:8878/index.html?leaf=content" },
      refs: ["框架/后台结构", "框架/阶段与解锁"]
    },
    {
      id: "07-05", group: "admin-config", category: "admin", module: "循环",
      name: "循环配置字段",
      desc: [
        "字段：循环名称（必填）；所属章节由画布位置决定（节点抽屉里可改节点所在循环）；一个章节可多个循环。",
        "章节底部加号新增循环，自动接在当前最后一个循环后面；循环之间用圆点连线；循环只能连同一章节的循环。"
      ],
      biz: [
        "添加循环 addPart(cid) → 追加到该章末尾并连接 partEdges；选中循环 → 抽屉改名称；拖动位置布局重算。",
        "发布校验：循环必须有名称、属于章节；循环链必须连成一条线；循环是节点所在容器（节点不能跨循环）。"
      ],
      data: [
        "parts[]：id、chapterId、name；partEdges[{from,to}]；nodes[].partId；layout() 根据节点数计算每循环宽高（PART_H、NODE_ROW 等）。"
      ],
      plan: [
        "正式接循环表（章节外键、排序、名称）；循环层作为章节与节点的中间层，后台/前台都按此三层模型。"
      ],
      status: "done",
      entry: { label: "后台 · 内容配置 → 循环", href: "http://127.0.0.1:8878/index.html?leaf=content" },
      refs: ["框架/后台结构"]
    },
    {
      id: "07-06", group: "admin-config", category: "admin", module: "节点",
      name: "节点配置字段（学 / 练 / 评）",
      desc: [
        "公共字段：类型（学/练/评，添加时选定可在抽屉改）；所在循环下拉；节点说明（字符串，C端内容卡展示；必填）；可否反复学习（是/否，默认是）。",
        "学节点：学习类型下拉（直播间 / 短视频 / 线上课程专栏）+ 对应列表单选（CONTENT_CATALOG；接口 live/live/room/list、video/short/video/list、goods/online/specialColumn/list）。",
        "练节点：工具类型下拉（情绪词 / 四方格 / ABC对练 / 挖宝山）；选四方格时显示题库勾选（3 道演示题，带顺序）；选 ABC对练 时显示练习组下拉（聆听四步/一致性表达/吵架暂停/辅导对练）+ 案例下拉（12 道案例）；评节点：从评题库按顺序勾选本节点题目（带顺序号、选项数、正确答案），并填「满血奖励积分」（1–999 整数，默认 10）；画布副标题显示「N 题 · 满血 +M 积分」或「ABC对练 · 组名 · 案例编号」。"
      ],
      biz: [
        "添加节点弹层选子类型 → 自动放到目标循环末尾并连线（addNode）→ 选中打开抽屉。",
        "绑定字段：f-type/f-part/f-desc/f-repeat/f-learn/f-tool/f-ping-reward 与 data-sifang / data-ping-q 勾选；改所在循环时重算前后连线。",
        "发布校验：节点不在循环 / 没写说明 / 练未选工具 / 四方格未选题 / 学未选类型或内容 / 评未选题或积分不在 1–999 整数 → 不能发布。"
      ],
      data: [
        "nodes[] 字段：id、chapterId、partId、type('学'|'练'|'评')、learnKind、targetId、targetName、tool、questionIds、abcGroup、abcCaseId、pingQuestionIds、pingReward、desc、repeat。",
        "LEARN_SOURCES mock（直播/线上课程/短视频表格字段）；SIFANG_BANK 3 题；PING_BANK 由 tutor-admin.js 管理（可增删改，启停题不出现）。"
      ],
      plan: [
        "正式版：节点表 + 各类型子表/关联；学节点从已有模块列表接口选目标；练工具按工具接各自题库配置；评节点绑定评题库有序列表 + 奖励积分；发布后学员端按配置渲染地图与评测。"
      ],
      status: "done",
      entry: { label: "后台 · 内容配置 → 节点", href: "http://127.0.0.1:8878/index.html?leaf=content" },
      refs: ["框架/后台结构", "06 评节点与宝箱动画", "工具/02 四方格资产"]
    },
    {
      id: "07-07", group: "admin-config", category: "admin", module: "发布",
      name: "发布更新与历史版本",
      desc: [
        "画布右上角「发布更新」；点击先跑校验，任一条不通过就显示提示（红字）并阻止发布；通过后在版本列表新增一条「发布 MM-DD HH:mm」，toast/提示已发布。",
        "历史版本：画布左上区域弹出面板，列出历史版本（名称、章节名 note、时间、作者）；点版本可查看，支持「恢复为当前草稿」；恢复后仍是草稿，需再次「发布更新」才影响学员端；可「退出历史」。"
      ],
      biz: [
        "publish()：list=problems()；若有问题 flash=list[0] + renderCanvas()；否则 versions.unshift({id,name,note,time,author,data:capture()}) + notice='已发布更新' + renderCanvas()。",
        "openHistory() 显示；showVersion(id) 只读查看；restoreVersion() 用快照 restoreState() 覆盖草稿；exitHistory() 回当前草稿。",
        "发布失败原因展示在抽屉/底部 toast；修复后再次发布。"
      ],
      data: [
        "versions[] 内存数组；capture()/restoreState() 深拷贝 chapters/parts/nodes/edges/partEdges/chapterEdges；draftBackup 记录恢复历史前的草稿。",
        "problems() 返回校验数组；无后端版本库、无接口。"
      ],
      plan: [
        "正式版：发布生成版本快照落库，学员端只读最近已发布版本；恢复历史版本生成新草稿并再次发布；版本保留操作人、时间、备注。"
      ],
      status: "done",
      entry: { label: "后台 · 内容配置 → 发布", href: "http://127.0.0.1:8878/index.html?leaf=content" },
      refs: ["框架/后台结构", "框架/结构图"]
    },

    /* ===================== 08 评题库 ===================== */
    {
      id: "08-01", group: "admin-ping", category: "admin", module: "评题库",
      name: "评题库列表与增删改查",
      desc: [
        "评题库页面（6Q AI → 导学师 → 评题库）：题号、题干、选项数、正确答案、状态（启用/停用）、排序、操作（编辑/启停/删除）；顶部「+ 新增题目」；筛选：题干关键词、状态；分页。",
        "新增/编辑抽屉：题号自动 PING-Qxxx（只读）、题干（必填）、2–6 个选项（可加/删选项，最少 2 最多 6）、正确答案单选圆点、状态、排序（≥0 整数）；保存前校验题干非空、选项非空且不重复、必须有一个正确项。",
        "停用的题不出现在内容配置评节点勾选列表；删除有确认；评题库演示数据存 localStorage，正式接后端题库表。"
      ],
      biz: [
        "进入页面 renderPingBankPage()：读 PING_BANK（localStorage tutor-admin-ping-bank-v1 或内置 5 题）→ 显示表格/筛选/分页。",
        "新增题目：生成下一个 PING-Qxxx → 编辑抽屉 → 保存校验 → PING_BANK.push → persist → 重绘。",
        "编辑/停启/删除：同步修改 PING_BANK → persist → 重绘；停用/启用切换按钮文案。"
      ],
      data: [
        "PING_BANK 字段：id、code、stem、options[]、answer(index)、status('启用'|'停用')、sort。",
        "存储：localStorage tutor-admin-ping-bank-v1；PING_BANK_SEED 5 道演示题；pingState{keyword,status,notice,drawer,seq}。",
        "校验函数在 bindPingBankPage().pb-save；排序按 sort 升序稳定。"
      ],
      plan: [
        "正式版表：评题干、选项 JSON/子表、正确答案、状态、排序、创建/更新时间；与评节点关联表按排序存题号。",
        "审核/停用已在题目列表；学员端只发启用题，已在节点的停用题不下发。"
      ],
      status: "done",
      entry: { label: "后台 · 评题库", href: "http://127.0.0.1:8878/index.html?leaf=ping-bank" },
      refs: ["06 评节点与宝箱动画", "框架/后台结构"]
    },
    {
      id: "08-02", group: "admin-ping", category: "admin", module: "练题库",
      name: "练题库 · ABC 案例与四组判定维度",
      desc: [
        "练题库页面（6Q AI → 导学师 → 练题库）：两个页签「ABC 案例（12）」「练习组与判定维度（4）」。",
        "ABC 案例表：案例编号、情境（说话人：原话）、场景、所属格、默认练习组、练习技术、状态、排序、操作（编辑/启停/删除）；筛选：关键词、默认练习组、状态；统一分页（10/20/50）。新增/编辑抽屉：说话人、情境原话、补充说明、场景、所属格、默认练习组、排序、练习技术、核心情绪词、话题摘要、情绪词（逗号）、事实关键词（逗号）、A 标准/踩雷示范答法、状态。",
        "练习组表：4 组（聆听四步 / 一致性表达 / 吵架暂停 / 辅导对练）+ 定位 + 维度数 + B 合格/不合格关键词数 + C 观察关键词数 + 案例数 + 状态；编辑抽屉可增删判定维度（编号/维度名/合格标准/不合格表现），并维护 B 合格关键词、B 不合格关键词、C 观察关键词与启停。"
      ],
      biz: [
        "进入页面 renderAbcBankPage()：读 abc-admin.js 的 ABC_CASES / ABC_GROUPS（localStorage tutor-admin-abc-cases-v1 / tutor-admin-abc-groups-v1，首次用 12 道案例 + 4 组种子）→ 分页渲染；AdminPager.bind 绑定分页。",
        "内容配置 → 练节点工具选「ABC对练」：抽屉显示「练习组」下拉与「案例」下拉（来源 ABC_ADMIN.getGroups/getCases），节点字段 abcGroup / abcCaseId；发布校验未选练习组或案例不能发布；画布节点副标题显示「ABC对练 · 组名 · 案例编号」。",
        "保存校验：案例必填说话人、情境原话、核心情绪词、至少 1 个情绪词；练习组必填名称、至少 1 条维度且维度名非空、至少 1 个 B 合格关键词；停用项不出现在节点下拉。"
      ],
      data: [
        "存储：localStorage tutor-admin-abc-cases-v1、tutor-admin-abc-groups-v1；种子来自资料 5.2 案例 12 道与 5.1 四组判定维度；与学员端 6q-tutor-app/abc-data.js 字段对应，正式版由题库接口下发。",
        "abc-admin.js 暴露 renderAbcBankPage、ABC_ADMIN（getCases/getGroups/allCases/allGroups/groupName/reset/state）；index.html 中在 canvas.js 之前加载。",
        "入口：http://127.0.0.1:8878/index.html?leaf=abc-bank"
      ],
      plan: [
        "正式版接后端练题库表（案例、练习组、判定维度、关键词），节点配置存 abcGroup / abcCaseId；学员端按接口拉取本节点配置并由模型按维度判定。",
        "审核/启停/排序沿用后台列表规范；改动记录可进历史版本。"
      ],
      status: "done",
      entry: { label: "后台 · 练题库", href: "http://127.0.0.1:8878/index.html?leaf=abc-bank" },
      refs: ["工具/04 ABC对练", "框架/后台结构"]
    },

    /* ===================== 09 学习记录 / 导学档案 ===================== */
    {
      id: "09-01", group: "admin-record", category: "admin", module: "学习记录",
      name: "学员档案列表与统一分页规范",
      desc: [
        "6Q AI → 导学师 → 学习记录下有 5 个页签：学员档案 / 前置测评记录 / 章节解锁流水 / 节点流水 / 奖励发放记录。",
        "学员档案列表列：学员（姓名/编号/手机）、前置测评（已完成/未完成+完成时间）、已解锁章节标签、节点进度条、评节点平均正确率、累计奖励积分（已入账/待领取）、最近学习、操作「查看导学档案」。",
        "学习记录所有列表统一分页：共 N 条 + 每页 10/20/50 条（默认 10）+ 上一页/页码/下一页；超过 7 页省略号；首页/末页按钮禁用；筛选/重置/切页签/改每页条数都回第 1 页；各列表独立保存页码。"
      ],
      biz: [
        "进入学习记录 → renderLearningRecordPage() → 读 lrState.tab 渲染页签与对应内容 → bind 对应事件 + bindLrPager()。",
        "查学员档案列表：LR.students 过滤 keyword → 渲染行 → 点「查看导学档案」→ lrState.studentId=ID → renderStudentDetail()。",
        "切换页签：lrState.tab 改值 + lrState.studentId=null + 重置该页签页码为 1 → 重绘。"
      ],
      data: [
        "演示数据：LR_STUDENT_SPECS（林小满 / 陈一诺 / 周子航 / 苏雨桐）→ buildLrData() 生成 students、unlockRows、nodeRows、rewardRows、preRows；静态内置，未与 APP 端本地存储同步。",
        "分页状态：lrPager{size:{},page:{}}、LR_PAGE_SIZES=[10,20,50]；AdminPager 暴露 paginate/html/bind/state；CSS #tutor-pager-extra。"
      ],
      plan: [
        "正式版接后台列表接口，分页参数 page/pageSize 与筛选条件；原型前端分页由 AdminPager 统一处理，表格容器内横滚不撑宽页面。",
        "学员端行为上报（测评、节点开始/完成、解锁、奖励领取）落库后驱动学习记录各页签。"
      ],
      status: "done",
      entry: { label: "后台 · 学习记录", href: "http://127.0.0.1:8878/index.html?leaf=learning-record" },
      refs: ["07 导学档案", "06 评节点与宝箱动画"]
    },
    {
      id: "09-02", group: "admin-record", category: "admin", module: "导学档案",
      name: "单学员导学档案（左身份卡 + 右 6 模块）",
      desc: [
        "左栏档案身份卡：返回学员档案按钮、头像（姓名首字）、姓名、编号·手机、前置测评状态标签、已解锁章节；基础信息（当前章节、当前循环、循环进度、最近学习）；目录锚点（01 前置测评 / 02 学习总览 / 03 章节与循环 / 04 学练评明细 / 05 奖励明细 / 06 ABC 对练记录）。",
        "右栏 01 前置测评：完成时间、用时、作答 4/4 题；4 张答案卡（这次想定下来的目标 / 最想提升的方面 / 愿意投资多少 / 接下来能投入多长时间 + 用途说明；空目标显示「说不上来，先跳过」）；未完成空状态。",
        "02 学习总览：4 个统计卡（已解锁章节 / 节点完成进度 / 评节点表现平均正确率+满血数 / 奖励积分已入账+待领取）+ 节点完成 / 章节解锁 / 循环完成三条进度条。",
        "03 章节与循环：全部 6 章，未解锁置灰；已解锁章标签（已解锁/学习中/已完成）、当前章高亮、解锁时间/来源/产品/订单、循环/节点/满血评数、进度条；展开循环显示每循环 4 节点状态（已完成为绿/进行中蓝/未开始灰）及评节点最佳星。",
        "04 学练评明细：学/练/评完成汇总；按开始时间倒序表（节点+所属章循环、类型、开始、完成、耗时含 59 分钟封顶标记、状态、评成绩与奖励）；分页。05 奖励明细：已入账/待领取汇总 + 奖励表（章节·循环、评节点、奖励类型、积分数量、获得星数、发放时间、状态、入账时间）。06 ABC 对练记录：通过/未通过汇总 + 完成时间、所属循环、练习组、案例、A/B/C 三幕是否准确、剩余心数、结果与第几次（演示数据 LR_ABC_RECORDS；不发宝箱积分）。"
      ],
      biz: [
        "点学员行「查看导学档案」→ lrState.studentId → renderStudentDetail() → 每次调用 LR=buildLrData() 重建演示数据 → 找对应学员 → 汇总计算。",
        "左栏目录 data-jump → 平滑滚动到 #sec-pre / sec-overview / sec-chapters / sec-nodes / sec-rewards；点「展开循环」→ 切换 lrState.expanded[ci] 重绘该章循环/节点卡片；分页按钮只驱动 04 明细分页。",
        "返回学员档案 → studentId=null → renderLearningRecordPage()。"
      ],
      data: [
        "汇总字段：summary{preDone,unlockedCount,totalChapters,totalNodes,doneNodes,totalPing,fullPing,avgAccuracy,accCount,claimedPoints,pendingPoints,lastTime}；abcRecords[] 来自 LR_ABC_RECORDS。",
        "结构：LR_BOOK 6 章循环；LR_LOOP_NODES 4 个示例节点（学直播/练四方格/评循环测评/学短视频，演示简化）；records[]；unlockMap；pre{status,completedAt,durationSec,goal,focus,invest,time}。",
        "样式：<style id=\"tutor-dossier-extra\">（.dossier/.dossier-side/.ds-sec/.pre-qa/.ov-bars/.type-chips 等）；<1100px 单列。"
      ],
      plan: [
        "正式版把 4 位演示学员换为学员真实数据；聚合由接口返回或前端汇总；左栏 sticky；打印/导出后续可加。",
        "当前演示数据覆盖：多章解锁/未解锁、满血/非满血评、待领取/已入账、59 分钟封顶、后台手动解锁、无订单/初始资格。"
      ],
      status: "done",
      entry: { label: "后台 · 学习记录 → 学员档案", href: "http://127.0.0.1:8878/index.html?leaf=learning-record" },
      refs: ["07 导学档案"]
    },
    {
      id: "09-03", group: "admin-record", category: "admin", module: "前置测评",
      name: "前置测评记录（全局页签）",
      desc: [
        "全局列出已完成的前置测评：学员、完成时间、用时、这次想定下来的目标（未填写显示「说不上来，先跳过」）、最想提升的方面、投资意愿、投入时长、操作（查看导学档案）。",
        "筛选：学员、最想提升的方面（12 项）、投资意愿（5 项）、投入时长（3 项）；分页；说明前置测评做完即记一次、之后不重做、只用于目标与方向参考，不按分数分章。"
      ],
      biz: [
        "进入页签 → lrPreTabHtml()：读 LR.preRows（来自 LR_STUDENT_SPECS[].pre）→ 按筛选项过滤、按完成时间倒序 → 分页渲染。",
        "点学员「查看导学档案」→ 进入该学员档案（01 前置测评模块读取同一份 pre 数据）。"
      ],
      data: [
        "pre 字段：status、completedAt、durationSec、goal、focus、invest、time；学员端完成前置测评时写入 localStorage tutor-quiz-record（同字段 + 本次 session tutor-quiz）。",
        "演示 4 条（周子航 goal 为空，演示跳过）。"
      ],
      plan: [
        "正式版收集学员端完成事件入库；与学员档案 01 模块同源同字段；可后续加按方向/投资/时长的分布统计但不改变本页列表。"
      ],
      status: "done",
      entry: { label: "后台 · 前置测评记录", href: "http://127.0.0.1:8878/index.html?leaf=learning-record" },
      refs: ["05 前置测评动画", "07 导学档案"]
    },
    {
      id: "09-04", group: "admin-record", category: "admin", module: "解锁流水",
      name: "章节解锁流水",
      desc: [
        "行字段：学员、章节、触发方式（课程核销 / 初始资格 / 后台手动）、关联课程产品、核销期次 / 订单号、解锁时间。",
        "筛选：学员、章节、触发方式；分页；说明：学员报读并核销课程后进入导学师触发解锁，每次解锁写入一行流水；同一章已解锁后重复进入不再新增（幂等）。"
      ],
      biz: [
        "lrUnlockTabHtml()：读 LR.unlockRows → 按筛选/排序（时间倒序）→ 分页渲染；全局共 13 条演示记录。",
        "正式流程：资格中心/订单核销回调 → 进入导学师比对最高章节 → 新增解锁流水（同一学员+章节唯一）。"
      ],
      data: [
        "unlockRows 字段：studentId、studentName、studentPhone、ci、chapterName、source、product、ref、at；来自 LR_STUDENT_SPECS[].unlocks（每学员初始资格 + 各章核销/后台手动）。"
      ],
      plan: [
        "正式表：tutor_chapter_unlock（学员、章节、来源、产品、期次/订单号、解锁时间），唯一键（学员,章节）。"
      ],
      status: "done",
      entry: { label: "后台 · 章节解锁流水", href: "http://127.0.0.1:8878/index.html?leaf=learning-record" },
      refs: ["07 导学档案", "框架/阶段与解锁"]
    },
    {
      id: "09-05", group: "admin-record", category: "admin", module: "节点流水",
      name: "节点流水（学 / 练 / 评）",
      desc: [
        "列：学员、章节、循环（编号+名称）、类型（学/练/评）、节点名称、开始时间、完成时间、耗时、状态（已完成/进行中）、评节点成绩（正确率、最佳星数、作答次数、奖励+状态；未完成显示作答中）。",
        "耗时：超过 59 分钟按 59 分钟封顶显示并标注「封顶」，悬停显示原始分钟（直接关闭 APP 的兜底）。",
        "筛选：学员、章节、节点类型、完成状态、开始时间范围；分页；口径：开始时间 = 点击节点的时间；完成时间 = 从节点返回导学师首页的时间；中途离开本期不单独管理；正确率取最近一次（答对/总题数）。"
      ],
      biz: [
        "lrNodesTabHtml()：LR.nodeRows 过滤（keyword/chapter/type/status/from-to）→ 按开始时间倒序 → 分页渲染；共 96 条演示记录。",
        "评节点行拼正确率/最佳星/作答次数/奖励标签；非评节点此列为 —。",
        "学员端正式上报：进入节点记开始，返回地图记完成；直接关 APP 由服务端/前端按 59 分钟封顶计算。"
      ],
      data: [
        "rec 字段：studentId/studentName/ci/chapterName/li/loopCode/loopName/ki/nodeKey/type/kind/nodeName/startedDate/completedDate/startedAt/completedAt/durationMin/status/ping{bestStars,lastCorrect,total,accuracy,attempts,reward{amount,type,stars,issuedAt,claimedAt,status}}。",
        "演示进度：LR_STUDENT_SPECS.doneLoops、current(ci,li,doneNodes,startedKi)、longNode（苏雨桐 2-0-2 72 分钟 → 封顶 59 分钟）生成。"
      ],
      plan: [
        "正式版由学员端埋点/接口上报驱动；数据表建议节点学习记录（学员、节点、开始、完成、耗时、状态、评成绩）与奖励发放记录关联。",
        "中间离开的节点本期不做单独管理。"
      ],
      status: "done",
      entry: { label: "后台 · 节点流水", href: "http://127.0.0.1:8878/index.html?leaf=learning-record" },
      refs: ["07 导学档案", "06 评节点与宝箱动画"]
    },
    {
      id: "09-06", group: "admin-record", category: "admin", module: "奖励流水",
      name: "奖励发放记录",
      desc: [
        "列出所有评节点满血奖励记录：学员、章节·循环、评节点、奖励类型（6Q积分）、积分数量、获得星数（3 颗）、发放时间、状态（待领取/已入账）、入账时间。",
        "口径：一个评节点首次满血通关只发一次；发放时间 = 满血通关、宝箱可打开时；入账时间 = 用户再点宝箱、积分流进账户时；未领取前状态为待领取；重做/反复满血通关不会再生成记录。",
        "筛选：学员 / 评节点、状态（待领取/入账）；分页。"
      ],
      biz: [
        "lrRewardsTabHtml()：读 LR.rewardRows → 筛选 keyword/rewardStatus → 按发放时间倒序 → 分页渲染。",
        "演示记录由 records[].ping.reward 生成：stars===3 才有 reward；claimed 状态用 pingMap[loop].reward ('claimed' | 'pending' | null) 控制；奖励积分从 LR_REWARD_POOL 轮取。",
        "正式领取动作对应学员端 claimReward()：写已入账时间 + 积分流水。"
      ],
      data: [
        "rewardRows 字段：studentId/studentName/studentPhone/ci/chapterName/li/loopCode/loopName/nodeKey/nodeName/type/amount/stars/issuedAt/claimedAt/status。",
        "唯一性建议：唯一键（studentId, nodeKey）；正式表 tutor_ping_reward + 积分流水关联订单/来源。"
      ],
      plan: [
        "正式接口：满血提交时服务端幂等建奖励记录（待领取）；学员点领取时事务写已入账 + 积分流水；本页查询记录。"
      ],
      status: "done",
      entry: { label: "后台 · 奖励发放记录", href: "http://127.0.0.1:8878/index.html?leaf=learning-record" },
      refs: ["06 评节点与宝箱动画", "07 导学档案"]
    },

    /* ===================== 10 本期不做 / 后续 ===================== */
    {
      id: "10-01", group: "later", category: "app", module: "不做范围",
      name: "导师 BOSS 对练",
      desc: [
        "旧版概念中的导师对练：新版可能要重新定义，本期不做。",
        "注意「练」节点类型仍然保留，只是它进的是后台配置的 AI 工具，不是导师对练。"
      ],
      biz: [
        "本期不设计内部流程，不建页面，不进入学习地图节点。"
      ],
      data: [
        "无字段/接口；见本期范围文档。"
      ],
      plan: [
        "等业务重新定义后再立需求。"
      ],
      status: "later",
      entry: { label: "本期不做" },
      refs: ["框架/本期范围"]
    },
    {
      id: "10-02", group: "later", category: "app", module: "不做范围",
      name: "修行打卡 / 订阅",
      desc: [
        "旧版中的修行打卡、订阅（开通学习路径订阅等）可能要重新定义，本期不做。",
        "本版本没有经验值概念，地图不展示学习力/等级体系。"
      ],
      biz: [
        "本期不设计内部流程，不进入地图或底部导航。"
      ],
      data: [
        "无字段/接口；见本期范围、待办。"
      ],
      plan: [
        "待业务确认方向后再设计。"
      ],
      status: "later",
      entry: { label: "本期不做" },
      refs: ["框架/本期范围", "框架/待办"]
    },
    {
      id: "10-03", group: "later", category: "app", module: "不做范围",
      name: "按身份切换学习路线",
      desc: [
        "本期四种身份（学员 / 导师 / 传播天使 / 传导）看到同一套五个阶段学员路线；按身份切换对应学习路线以后再做。",
        "当前原型顶部角色切换（学员/导师/传播天使）是演示能力，不代表本期正式规则；正式只开学员路线。"
      ],
      biz: [
        "本期正式流程不做角色分流；演示版保留角色切换用于评审。"
      ],
      data: [
        "tutor-role / tutor-roles 仅原型演示；正式见框架/本期范围与 02-memory 决策。"
      ],
      plan: [
        "后续版本实现身份路由分发与对应内容配置。"
      ],
      status: "later",
      entry: { label: "本期不做（演示有角色切换）" },
      refs: ["框架/本期范围"]
    },
    {
      id: "10-04", group: "later", category: "app", module: "不做范围",
      name: "等级体系与学习力表演",
      desc: [
        "等级体系未确认；地图不展示学习力或等级，定级动画里也不先定等级表演。",
        "定级只做章节解锁与节点点亮，不做升级/经验值动画。"
      ],
      biz: ["本期不定义等级规则。"],
      data: ["无等级字段/接口；见框架/待办第 8 条。"],
      plan: ["待等级体系确认后再定展示与动画。"],
      status: "later",
      entry: { label: "本期不做" },
      refs: ["框架/待办", "框架/本期范围"]
    }
  ]
};
