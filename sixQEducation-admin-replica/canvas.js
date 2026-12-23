var page = "ai-tools";
const SYSTEMS = [
  { name: '6Q业务', menus: [
    { name: '工作台', children: [] },
    { name: '权限管理', children: ['菜单管理', '角色管理', '权限配置', '账号管理', '新增账号', '编辑账号', '查看账号', '系统日志'] },
    { name: '组织架构管理', children: ['组织架构', '员工管理', '运营服务单位', '区域成熟评估'] },
    { name: '用户管理', children: ['会员管理', '会员概要', '新增会员', '家庭组', '新增家庭组', '礼包管理', '权益管理', '级别礼包管理', '礼包套餐', '分期设置', '黑白名单管理', '领袖营黑白名单', '领袖营白名单', '领袖营黑名单'] },
    { name: '线下课程管理', children: [
      { name: '产品管理', children: ['费用项', '产品标签', '产品分类', '课程产品'] },
      { name: '商品管理', children: ['商品标签', '商品分类', '课程商品', '价格设置', '评价管理'] }
    ] },
    { name: '领袖营', children: ['领袖营产品', '产品配置', '产品分类', '产品标签', '报读费用项', '领袖营课程分类', '领袖营课程类型', '课时标准', '领袖营班级', '领袖营课程', '营期管理', '类型管理', '计划管理', '周营班级', '领袖营商品', '领袖营商品标签', '领袖营商品分类', '领袖营商品价格设置', '领袖营商品评价', '实施管理', '领袖营实施', '周营名额查询', '连营管理', '报读学员', '学习档案', '学员证书', '报读记录', '调查问卷', '入营问卷', '离营问卷', '迎接欢送任务管理'] },
    { name: '线上课程管理', children: ['分类管理', '内容管理', '视频管理', '直播管理', '专栏管理', '会员卡管理', '训练营管理'] },
    { name: '6Q商城', children: ['商品分类', '商品规格', '物流公司', '运费模板', '商品管理', '商品评价', '退换货地址设置', '自提地址管理'] },
    { name: '订单中心', children: ['课程订单', '课程退费订单', '报读订单', '报读取消订单', '报读改期记录', '席位预定金订单', '礼包订单', '礼包退费订单', '身份资格退费订单', '身份降级订单', '礼包分期订单', '礼包变更记录', '礼包分期计划', '会员卡订单', '会员卡售后订单', '套餐订单', '订阅付费订单', '商城订单', '6q商城订单', '6q商城售后订单', '领袖营订单', '报读支付订单', '连营订单', '异常报读记录', '卡券订单', '卡券退费订单', '其它订单', '其它退费订单', '一对一服务订单', '销售订单', '退费订单', '异常订单', '购买订单', '售后记录', '物流/核销记录'] },
    { name: '资格中心', children: ['线下课程资格', '线下课程资格延期记录', '线上课程资格', '线下课程赠送记录', '线上课程赠送记录', '线下课程资格批量赠送记录', '线上课程资格批量赠送记录', '用户商品序列码'] },
    { name: '营销管理', children: ['套餐管理', '优惠券管理', '优惠券制作', '优惠券发放', '卡券管理', '领券中心', '卡券赠送记录', '商品分类', '卡券商品', '导师激励活动', '用户活动动态', '用户报读记录', '用户实践记录', '领取记录', '限时特价', '拼团管理', '拼团活动', '开团管理', '参团记录', '虚拟用户', '赠品管理', '普通商品赠品活动', '赠品活动', '会销商品赠品活动', '会销赠品活动模版', '会销赠品模版商品列表', '直播商品赠品活动', '赠品活动商品列表', '赠送记录', 'TOP公益项目', 'TOP公益活动', 'TOP活动总览', 'TOP参与名单', '活动配置', '活动聊天群', '活动学校', '学校类型', '教师职务', '活动管理', '报读活动'] },
    { name: '运营管理', children: ['APP版本管理', '资讯管理', '资讯导航管理', '短视频管理', '数据概览', '查看数据', '查看评论', '短视频评论管理', '举报管理', '举报类型', '举报情况', '短视频分类', '资讯文章', '文章分类管理', '文章管理', '文章评论管理', '素材上传管理', '文案管理', '音频专区', '音频管理', '音频分类', '音频专辑', '热门搜索管理', '首页置顶图标管理', '意见反馈分类', '意见反馈', '帮助中心', '问题类型管理', '问题管理', '广告管理', '屏蔽词库', '平台协议', '购买须知', '新增须知', '编辑须知', '首页专题', '首页金刚区', '公告管理', '申请原因管理', '客服管理'] },
    { name: '政策管理', children: ['归属政策', '报读政策', '补偿政策', '减免政策', '分成政策', '商品查询', '操作记录', '支付设置', '提前离营政策管理', '换课政策', '换课申请', '换课记录', '资格关联审批流', '退费政策'] },
    { name: '报表管理', children: ['财务类报表', '充值记录', '平台流水明细', '用户流水明细', '订单汇总报表', '余额管理', '余额台账', '提现管理', '月度账单', '人员类报表', '天使等级统计表', '导师等级统计表', '用户地区记录', '课程类报表', '沙龙课程报表', '礼包分期明细', '会务核算', '签到收入汇总', '会销商品业绩', '签到收入明细', '课程招生数据排行', '数据类报表', '购买须知点击记录'] },
    { name: '申请管理', children: ['申请传播天使/导师管理', '权益发放', '归属调整管理', '发起申请', '二类券使用申请', '领袖营特殊申请', '头衔申请管理', '身份转让管理', '传播天使身份转让', '导师身份转让', '账户注销', '其他申请', '讲课成长值申请', '开课申请', '课程卡延期申请', '单位专场', '单位专场申请', '跟进人调整', '专场商品管理', '审批流程配置', '授牌点申请', '易拉宝申请管理', '易拉宝类型', '传播天使/导师个人模版', '行程变更申请', '提前离营申请', '线下课程特殊申请', '换购申请', '儿童账号升级'] },
    { name: '设置', children: ['个人信息', '安全设置'] },
    { name: '测评管理', children: ['测评模板管理', '测评商品管理', '新增商品', '编辑商品', '测评介绍', '测评反馈', '测评数据', '测评主题', '维度管理', '分类管理'] },
    { name: '统计分析报表', children: ['活动业绩报表'] },
    { name: '常驻苹果树', children: ['配置管理', '苹果树阶段管理', '任务管理', '弹幕管理', '头像框管理', '规则管理', '排行榜管理', '数据管理', '数据概要', '数据明细', '发放管理', '常驻游戏管理', '签到活动管理'] },
    { name: '周年庆抽奖', children: ['抽奖活动管理', '集卡组管理'] },
  ] },
  { name: '直播', menus: [
    { name: '工作台', children: [] },
    { name: '主播管理', children: ['主播', '团队', '新增团队'] },
    { name: '直播间管理', children: ['归属业绩类型', '直播间', '新增直播间', '编辑直播间', '复制直播间', '观看用户', '直播订单数据', '团队数据报表'] },
    { name: '直播商品管理', children: ['商品组合管理', '新增商品组合', '编辑商品组合', '积分商品管理', '智惠go活动管理', '智惠go活动商品管理', '新增活动商品', '复制活动商品', '开团管理', '参团记录', '虚拟用户'] },
    { name: '直播运营管理', children: ['直播抽奖活动管理', '调查问卷管理', '公告管理', '意见反馈'] },
    { name: '数据报表', children: ['数据大屏'] },
  ] },
  { name: '排课管理', menus: [
    { name: '排课管理', children: ['发起排课', '编辑排课'] },
    { name: '日程管理', children: ['用户日程', '日程邀请记录'] },
    { name: '计划管理', children: ['线上课程计划管理', '活动计划管理'] },
    { name: '平台课表（全部）', children: [] },
    { name: '平台课表（部门）', children: [] },
    { name: '课程数据统计', children: ['运营服务单位课程统计', '导师课程统计'] },
    { name: '年度节日管理', children: [] },
  ] },
  { name: '社区', menus: [
    { name: '工作台', children: [] },
    { name: '话题管理', children: ['话题分类', '话题审核', '话题列表'] },
    { name: '问题管理', children: ['问题列表', '问题标签'] },
    { name: '观点PK管理', children: ['观点PK列表'] },
    { name: '社区运营管理', children: ['社区配置', '黑名单用户管理', '用户动态', '举报管理', '举报类型', '举报情况', '举报内容', '申诉管理', '申诉列表', '社区数据', '用户活动数据', '数据概要', '数据明细', '操作日志', '导航管理', '排行管理', '规则奖励介绍'] },
  ] },
  { name: '高EQ导师管理', menus: [
    { name: '工作台', children: ['首页'] },
    { name: '高EQ导师管理', children: ['高EQ导师', '外聘导师', '导师黑名单', '导师头衔管理', '高EQ导师级别管理', '导师方向管理', '个人方向', '业务方向', '高EQ导师职级管理', '导师职级头衔配置', '课程风格管理', '擅长领域管理', '协议模版'] },
    { name: '成长值管理', children: ['成长值台账', '成长值流水'] },
    { name: '档案管理', children: ['线下学习档案', '线上学习档案', '线下授课档案', '领袖营授课档案', '线下课程一办三团档案', '领袖营一办三团档案', '学习修活动档案', '指导档案', '导师课程档案'] },
    { name: '职级管理', children: ['职级导师', '方向管理', '职级权益设置'] },
    { name: '晋升组管理', children: ['晋升组导师', '绿色通道审批', '晋升审批', '晋升答辩', '必修项模板', '选修项模板', '修炼层面类型设置'] },
    { name: '指导关系管理', children: ['指导老师管理', '指导记录管理', '关系申请记录', '指导关系设置', '指导规则', '关系取消原因'] },
    { name: '梯队管理', children: ['梯队', '梯队导师', '梯队磨课', '磨课计划', '验收试讲'] },
    { name: '督导管理', children: ['督评记录'] },
    { name: '运营管理', children: ['学习成长管理', '热门课程管理', '线下课程管理', '线上课程管理', '一办三团招募管理', '学习修活动管理', '学习感想', '感想类型', '感想文章', '导师勋章', '勋章设置', '学习指引设置', '学习指引', '成长值兑换积分配置', '梯队介绍', '帮助中心'] },
  ] },
  { name: '传播天使管理', menus: [
    { name: '工作台', children: ['首页'] },
    { name: '传播天使管理', children: ['天使名单', '天使黑名单', '天使级别', '推荐关系管理', '归属关系管理', 'CRM管理', '客户标签管理', '跟进示例维护', '课程筛选配置', '筛选模板管理', '跟进记录查询', '专属标注记录', '协议模版'] },
    { name: '成长值管理', children: ['成长值台账', '成长值流水'] },
    { name: '档案管理', children: ['销售业绩档案', '线下学习档案', '线下授课档案', '线下一办三团档案', '领袖营一办三团档案', '线上学习档案', '学习修活动档案'] },
    { name: '星级管理', children: ['星级记录', '升级规则', '成长任务管理', '星级权益设置', '勋章管理', '勋章设置', '勋章记录'] },
    { name: '运营管理', children: ['学习成长管理', '热门课程管理', '线下课程管理', '线上课程管理', '一办三团招募管理', '学习修活动管理', '学习感想', '感想类型', '感想文章', '成长值兑换积分配置'] },
  ] },
  { name: '计划与实施', menus: [
    { name: '首页', children: [] },
    { name: '线下课程会务', children: ['计划管理', '课程会务', '学习档案', '积分记录'] },
    { name: '一办三团招募', children: ['一办三团招募管理', '答疑导师管理'] },
    { name: '学习修活动', children: ['活动类型', '活动管理'] },
    { name: '会务工具', children: ['场地管理', '营地管理', '人员岗位管理', '岗位模板', '证书管理', '胸牌管理', '问卷模板', '会务问卷', '领袖营问卷', '会销模板管理', '课件模版', '导师课程素材管理', '招生标准配置', '岗位工作模板', '岗位积分规则', '标签分类', '标签管理', '跟进示例', '设备管理'] },
  ] },
  { name: '领袖营薪酬板块', menus: [
    { name: '工作人员管理', children: ['人才库', '人员招募记录', '领袖营人员管理', '班级管理', '领袖营课表', '周营课表', '班级课表', '跨班导师'] },
    { name: '考勤管理', children: ['签到记录', '请假及疑异处理', '考勤汇总', '提前入营/连营管理'] },
    { name: '绩效评级', children: ['营前绩效', '营中绩效', '营后绩效', '绩效考核', '人员评级', '导师督评', '班级考核', '安全考核', '问卷收集'] },
    { name: '薪酬管理', children: ['薪酬核算', '薪酬核算列表', '薪酬账单', '薪酬发放', '薪酬发放列表'] },
    { name: '基础设置', children: ['岗位基准薪酬', '问卷配置', '题库配置', '工资项配置', '个税设置', '申请原因设置', '评比项目设置', '课表设置', '领袖营课表模板', '课表配置', '营地管理'] },
    { name: '招募培训', children: ['招聘岗位配置', '招募列表', '人员培训', '验收考试'] },
    { name: '就医记录管理', children: [] },
    { name: '领袖营大屏', children: [] },
    { name: '标杆学员档案室', children: [] },
    { name: '情绪处理登记', children: [] },
  ] },
  { name: '积分管理', menus: [
    { name: '积分规则配置', children: ['全局设置', '积分规则', '推广商品管理', '推广商品组管理', '新增推广商品组', '编辑推广商品组', '推广活动管理', '新增推广活动', '复制推广活动', '积分预警配置', '积分获取预警监控配置', '预警消息通知', '积分获取管理', '积分任务分类', '积分获取场景配置', '积分获取任务'] },
    { name: '积分活动', children: ['抽奖活动', '特定活动'] },
    { name: '积分商城', children: ['积分区间', '商品管理', '限时兑换', '限时兑换活动', '新增活动', '编辑活动', '复制活动'] },
    { name: '积分申请', children: ['用户申请', '组织预算申请'] },
    { name: '积分台账', children: ['数据报表', '积分商品订单', '积分流水明细', '用户积分余额', '积分发放排名', '积分成本汇总', '组织账单汇总'] },
    { name: '积分运营管理', children: ['广告管理', '新增广告', '编辑广告', '分享攻略', '问题管理', '新增问题', '编辑问题'] },
  ] },
  { name: '视频号管理', menus: [
    { name: '商品管理', children: ['视频号商品管理', '商品列表', '添加商品', '编辑商品', '类目管理', '品牌管理'] },
    { name: '视频号订单', children: ['订单列表', '视频号售后订单', '售后订单列表'] },
    { name: '视频号角色管理', children: ['视频号分享员管理'] },
    { name: '优选联盟', children: ['达人管理'] },
  ] },
  { name: '一对一服务', menus: [
    { name: '一对一服务', children: ['服务记录', '预定记录', '用户评价', '服务对象'] },
    { name: '一对一服务卡', children: [] },
    { name: '订单中心', children: ['销售订单', '退费订单'] },
    { name: '服务商品', children: [] },
    { name: '咨询师名单', children: [] },
    { name: '基础设置', children: ['咨询工作室', '咨询师属性配置', '评级维度配置', '咨询配置'] },
  ] },
];
SYSTEMS.splice(1, 0, {
  name: "6Q AI",
  menus: [
    { name: "智能体工具管理", children: ["工具管理"] },
    { name: "导学师", children: ["内容配置", "练题库", "评题库", "学习记录"] },
    { name: "AI专区", children: ["工具管理", "积分规则", "补给包", "消耗返还", "订单管理", "情绪词数据源"] }
  ]
});
var systemName = "6Q AI";
var systemLastPage = {};
var menuOpen = { "6Q AI/智能体工具管理": true, "6Q AI/导学师": true, "6Q AI/AI专区": true, "直播/直播间管理": true, "6Q业务/运营管理": true, "6Q业务/线上课程管理": true };
var adderOpen = false;

var NODE_W = 240;
var NODE_H = 72;
var GAP = 64;
var PAD_L = 48;
var PAD_R = 56;
var HEAD = 42;
var INNER_TOP = 18;
var INNER_BOT = 20;
var CHAPTER_Y = 88;
var CHAPTER_GAP = 96;
var PART_INSET = 12;
var PART_GAP = 22;
var NODE_ROW = 38;
var PART_H = NODE_ROW + NODE_H + 14;

var chapters = [
  { id: "c1", name: "序章", unlock: "none", productId: "", x: 48, first: true },
  { id: "c2", name: "分享会", unlock: "course", productId: "p4", x: 808, first: false }
];
var parts = [
  { id: "pt1", chapterId: "c1", name: "1-1 6Q 是什么" },
  { id: "pt2", chapterId: "c1", name: "1-2 6Q 的六层修炼" },
  { id: "pt3", chapterId: "c2", name: "2-1 养娃不焦虑" }
];
var partEdges = [{ from: "pt1", to: "pt2" }];
var nodes = [
  { id: "n1", chapterId: "c1", partId: "pt1", type: "学", learnKind: "直播间", targetId: "10021", targetName: "序章开学直播", tool: "", desc: "看一节开学直播", repeat: "是" },
  { id: "n2", chapterId: "c1", partId: "pt1", type: "练", learnKind: "", tool: "情绪词", questionIds: [], desc: "做一次情绪词练习", repeat: "是" },
  { id: "n4", chapterId: "c1", partId: "pt2", type: "评", learnKind: "", tool: "", pingQuestionIds: ["PING-Q001", "PING-Q002", "PING-Q003"], pingReward: 10, desc: "做一次开学测评", repeat: "是" },
  { id: "n3", chapterId: "c2", partId: "pt3", type: "学", learnKind: "短视频", targetId: "SV-1001", targetName: "分享会开场", tool: "", desc: "看一条分享会短视频", repeat: "是" }
];
var edges = [{ from: "n1", to: "n2" }];
var chapterEdges = [{ from: "c1", to: "c2" }];
var selected = { kind: "node", id: "n1" };
var selectedEdge = null;
var linkFrom = null;
var drag = null;
var view = { x: 0, y: 0 };
var world = { w: 0, h: 0 };
var panDrag = null;
var suppressClick = false;
var spaceDown = false;
var WORLD_SCALE = 2;
var flash = "";
var notice = "";
var drawerOpen = true;
var historyOpen = false;
var previewId = "draft";
var draftBackup = null;
var versions = [];
var LEARN_SOURCES = {
  "直播间": {
    module: "直播 · 直播间管理",
    api: "live/live/room/list",
    columns: ["直播间ID", "标题", "开播时间", "直播状态"],
    rows: [
      { id: "10021", label: "序章开学直播", cells: ["10021", "序章开学直播", "2026-03-01 19:30", "待开播"] },
      { id: "10022", label: "分享会直播", cells: ["10022", "分享会直播", "2026-03-08 19:30", "直播中"] },
      { id: "10023", label: "一阶答疑直播", cells: ["10023", "一阶答疑直播", "2026-02-16 20:00", "已完播"] }
    ]
  },
  "线上课程": {
    module: "线上课程管理 · 专栏管理",
    api: "goods/online/specialColumn/list",
    columns: ["专栏ID", "专栏名称", "更新期数", "状态"],
    rows: [
      { id: "88001", label: "高EQ智慧父母一阶", cells: ["GOS-OC-001", "高EQ智慧父母一阶", "24", "上架"] },
      { id: "88002", label: "高EQ智慧父母二阶", cells: ["GOS-OC-002", "高EQ智慧父母二阶", "18", "上架"] }
    ]
  },
  "短视频": {
    module: "运营管理 · 短视频管理",
    api: "video/short/video/list",
    columns: ["短视频标题", "分类", "视频类型", "状态"],
    rows: [
      { id: "SV-1001", label: "分享会开场", cells: ["分享会开场", "分享会", "免费视频", "上架"] },
      { id: "SV-1002", label: "一阶课堂片段", cells: ["一阶课堂片段", "一阶", "付费视频", "上架"] },
      { id: "SV-1003", label: "二阶练习说明", cells: ["二阶练习说明", "二阶", "免费视频", "下架"] }
    ]
  }
};
var chapterProductQuery = { name: "", code: "", productCategoryId: "" };
var chapterTreeOpen = false;
var chapterTreeExpanded = { c1: true, c4: true };
var COURSE_OPTIONS = [
  { id: "P-10086", name: "分享会" },
  { id: "P-20001", name: "高EQ智慧父母一阶" },
  { id: "P-20002", name: "高EQ智慧父母二阶" },
  { id: "P-30001", name: "亲密关系工作坊" }
];
var PLUS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/></svg>';
var CHAPTER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 9h16"/></svg>';
var CLOCK_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 8v5l3 2"/></svg>';

function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
function nodesIn(cid) { return nodes.filter(function (n) { return n.chapterId === cid; }); }
function partsIn(cid) { return parts.filter(function (p) { return p.chapterId === cid; }); }
function nodesInPart(pid) { return nodes.filter(function (n) { return n.partId === pid; }); }
function outsOf(id) { return edges.filter(function (e) { return e.from === id; }); }
function chapterOuts(id) { return chapterEdges.filter(function (e) { return e.from === id; }); }
function partOuts(id) { return partEdges.filter(function (e) { return e.from === id; }); }

function orderChain(list, edgeList) {
  var ids = {};
  list.forEach(function (n) { ids[n.id] = n; });
  var incoming = {};
  list.forEach(function (n) { incoming[n.id] = 0; });
  edgeList.forEach(function (e) {
    if (ids[e.from] && ids[e.to]) incoming[e.to] += 1;
  });
  var ordered = [];
  var seen = {};
  function walk(id) {
    if (!id || seen[id] || !ids[id]) return;
    seen[id] = 1;
    ordered.push(ids[id]);
    var next = edgeList.filter(function (e) { return e.from === id && ids[e.to]; })[0];
    if (next) walk(next.to);
  }
  list.filter(function (n) { return !incoming[n.id]; }).forEach(function (n) { walk(n.id); });
  list.forEach(function (n) { if (!seen[n.id]) ordered.push(n); });
  return ordered;
}
function orderedNodes(pid) { return orderChain(nodesInPart(pid), edges); }
function orderedParts(cid) { return orderChain(partsIn(cid), partEdges); }

function layout() {
  chapters.forEach(function (c) {
    if (c.y == null) c.y = CHAPTER_Y;
    var plist = orderedParts(c.id);
    if (!plist.length) {
      c.w = 460;
      c.h = HEAD + 96;
      return;
    }
    var maxCount = 1;
    plist.forEach(function (p) { maxCount = Math.max(maxCount, Math.max(nodesInPart(p.id).length, 1)); });
    c.w = PART_INSET * 2 + 40 + maxCount * NODE_W + (maxCount - 1) * GAP + 56;
    var top = HEAD + 12;
    plist.forEach(function (p) {
      p.x = c.x + PART_INSET;
      p.y = c.y + top;
      p.w = c.w - PART_INSET * 2;
      p.h = PART_H;
      orderedNodes(p.id).forEach(function (n, i) {
        n.x = p.x + 40 + i * (NODE_W + GAP);
        n.y = p.y + NODE_ROW;
      });
      top += PART_H + PART_GAP;
    });
    c.h = top - PART_GAP + 40;
  });
}
function pushFollowing(cid) {
  layout();
  var origin = byId(chapters, cid);
  if (!origin) return;
  chapters.forEach(function (c) {
    if (c.id === origin.id) return;
    var vertical = c.y < origin.y + origin.h && origin.y < c.y + (c.h || 0);
    if (!vertical || c.x < origin.x) return;
    var minX = origin.x + origin.w + CHAPTER_GAP;
    if (c.x < minX) c.x = minX;
  });
}

function chainIssues(list, edgeList, emptyText, brokenText) {
  var issues = [];
  if (!list.length) {
    if (emptyText) issues.push(emptyText);
    return issues;
  }
  var ids = {};
  list.forEach(function (item) { ids[item.id] = 1; });
  var incoming = {};
  list.forEach(function (item) { incoming[item.id] = 0; });
  edgeList.forEach(function (e) {
    if (ids[e.from] && ids[e.to]) incoming[e.to] += 1;
  });
  list.forEach(function (item) {
    var count = edgeList.filter(function (e) { return e.from === item.id && ids[e.to]; }).length;
    if (count > 1) issues.push(item.name ? item.name + " 连出了多条线" : "有节点连出了多条线");
  });
  var starts = list.filter(function (item) { return !incoming[item.id]; });
  if (starts.length !== 1) issues.push(brokenText);
  var seen = {};
  var cur = starts[0] && starts[0].id;
  var guard = 0;
  while (cur && guard < 80) {
    if (seen[cur]) { issues.push("连线出现了循环"); break; }
    seen[cur] = 1;
    var next = edgeList.filter(function (e) { return e.from === cur && ids[e.to]; })[0];
    cur = next ? next.to : null;
    guard += 1;
  }
  if (Object.keys(seen).length !== list.length) issues.push(brokenText);
  return issues;
}

function problems() {
  var list = [];
  nodes.forEach(function (n) {
    if (!n.partId || !byId(parts, n.partId)) list.push("有节点不在循环里");
    if (!String(n.desc || "").trim()) list.push("有节点还没写说明");
    if (n.type === "练" && !n.tool) list.push("有练习节点还没选工具");
    if (n.type === "练" && n.tool === "四方格" && !(n.questionIds && n.questionIds.length)) list.push("四方格节点还没选题");
    if (n.type === "练" && n.tool === "ABC对练" && (!n.abcGroup || !n.abcCaseId)) list.push("有 ABC 对练节点还没选练习组和案例");
    if (n.type === "学" && !n.learnKind) list.push("有学习节点还没选类型");
    if (n.type === "学" && n.learnKind && !n.targetId) list.push("有学习节点还没从列表里选择内容");
    if (n.type === "评") {
      if (!(n.pingQuestionIds && n.pingQuestionIds.length)) list.push("有评节点还没从评题库选题");
      var pReward = Number(n.pingReward);
      if (!(pReward >= 1 && pReward <= 999) || Math.floor(pReward) !== pReward) list.push("有评节点的满血奖励积分不在 1–999 之间");
    }
  });
  edges.forEach(function (e) {
    var a = byId(nodes, e.from), b = byId(nodes, e.to);
    if (a && b && a.partId !== b.partId) list.push("节点不能连到别的循环");
  });
  parts.forEach(function (p) {
    if (!String(p.name || "").trim()) list.push("有循环没有名称");
    if (!p.chapterId || !byId(chapters, p.chapterId)) list.push("有循环不在章节里");
  });
  partEdges.forEach(function (e) {
    var a = byId(parts, e.from), b = byId(parts, e.to);
    if (a && b && a.chapterId !== b.chapterId) list.push("循环不能连到别的章节");
  });
  chapters.forEach(function (c) {
    if (!String(c.name || "").trim()) list.push("有章节没有名称");
    if (!c.first && c.unlock === "course" && !String(c.productId || "").trim()) list.push(c.name + " 还没选课程产品");
    chainIssues(partsIn(c.id), partEdges, c.name + " 里还没有循环", c.name + " 里的循环没有连成一条线").forEach(function (text) {
      list.push(text);
    });
    partsIn(c.id).forEach(function (p) {
      chainIssues(nodesInPart(p.id), edges, p.name + " 里还没有节点", p.name + " 里的节点没有连成一条线").forEach(function (text) {
        list.push(text);
      });
    });
  });
  chainIssues(chapters, chapterEdges, "", "章节没有连成一条线").forEach(function (text) {
    list.push(text);
  });
  var uniq = [];
  list.forEach(function (text) { if (uniq.indexOf(text) < 0) uniq.push(text); });
  return uniq;
}

function currentSystem() {
  return SYSTEMS.filter(function (s) { return s.name === systemName; })[0] || SYSTEMS[0];
}
function pageKey(parent, name) {
  if (systemName === "6Q AI" && parent === "智能体工具管理" && name === "工具管理") return "agent-tools";
  if (systemName === "6Q AI" && parent === "导学师" && name === "内容配置") return "content";
  if (systemName === "6Q AI" && parent === "导学师" && name === "练题库") return "abc-bank";
  if (systemName === "6Q AI" && parent === "导学师" && name === "评题库") return "ping-bank";
  if (systemName === "6Q AI" && parent === "导学师" && name === "学习记录") return "learning-record";
  if (systemName === "6Q AI" && parent === "AI专区") {
    var aiMap = {
      "工具管理": "ai-tools", "积分规则": "ai-points", "补给包": "ai-pack",
      "消耗返还": "ai-return", "订单管理": "ai-orders", "情绪词数据源": "ai-emotion-source"
    };
    if (aiMap[name]) return aiMap[name];
  }
  if (systemName === "6Q业务" && parent === "线下课程管理" && name === "产品分类") return "product-category";
  if (systemName === "6Q业务" && parent === "线下课程管理" && name === "课程产品") return "course-product";
  if (name === "线下课程资格") return "qc-offline";
  if (name === "线上课程资格") return "qc-online";
  if (systemName === "直播" && parent === "直播间管理" && name === "直播间") return "live-room-list";
  if (systemName === "6Q业务" && parent === "运营管理" && name === "短视频管理") return "short-video-list";
  if (systemName === "6Q业务" && parent === "线上课程管理" && name === "专栏管理") return "column-list";
  if (name === "销售订单") return "sales";
  return "frame:" + systemName + "/" + (parent ? parent + "/" : "") + name;
}
function defaultPageForSystem(sys) {
  if (sys === "6Q AI") return "ai-tools";
  var s = SYSTEMS.filter(function (x) { return x.name === sys; })[0];
  var first = s && s.menus && s.menus[0];
  return first ? pageKey("", first.name) : "frame:" + sys + "/工作台";
}
function pageLabel() {
  if (page === "agent-tools") return "智能体工具管理";
  if (page === "content") return "内容配置";
  if (page === "abc-bank") return "练题库";
  if (page === "ping-bank") return "评题库";
  if (page === "learning-record") return "学习记录";
  if (page === "ai-tools") return "工具管理";
  if (page === "ai-points") return "积分规则";
  if (page === "ai-pack") return "补给包";
  if (page === "ai-return") return "消耗返还";
  if (page === "ai-orders") return "订单管理";
  if (page === "ai-emotion-source") return "情绪词数据源";
  if (page === "product-category") return "产品分类";
  if (page === "course-product") return "课程产品";
  if (page === "sales") return "销售订单";
  if (page === "qc-offline") return "线下课程资格";
  if (page === "live-room-list") return "直播间";
  if (page === "short-video-list") return "短视频管理";
  if (page === "column-list") return "专栏管理";
  if (page === "qc-online") return "线上课程资格";
  if (page.indexOf("frame:") === 0) return page.split("/").pop();
  return "页面";
}
function menuHtml() {
  return currentSystem().menus.map(function (item) {
    var kids = item.children || [];
    var open = !!menuOpen[systemName + "/" + item.name];
    var parentOn = !kids.length && page === pageKey("", item.name);
    var html = '<button class="group' + (parentOn ? " on" : "") + '" data-group="' + esc(item.name) + '">' + esc(item.name) + (kids.length ? (open ? "  ▾" : "  ▸") : "") + "</button>";
    if (!open) return html;
    return html + kids.map(function (child) {
      if (typeof child === "string") {
        var id = pageKey(item.name, child);
        return '<button class="sub' + (page === id ? " on" : "") + '" data-parent="' + esc(item.name) + '" data-name="' + esc(child) + '">' + esc(child) + "</button>";
      }
      var nestKey = systemName + "/" + item.name + "/" + child.name;
      var nestOpen = !!menuOpen[nestKey];
      var nest = '<button class="sub" data-parent="' + esc(item.name) + '" data-nest="' + esc(child.name) + '">' + esc(child.name) + (nestOpen ? "  ▾" : "  ▸") + "</button>";
      if (!nestOpen) return nest;
      return nest + (child.children || []).map(function (leaf) {
        var lid = pageKey(item.name, leaf);
        return '<button class="leaf' + (page === lid ? " on" : "") + '" data-parent="' + esc(item.name) + '" data-name="' + esc(leaf) + '">' + esc(leaf) + "</button>";
      }).join("");
    }).join("");
  }).join("");
}
function render() {
  document.getElementById("sys-tabs").innerHTML = SYSTEMS.map(function (s) {
    return '<button type="button" class="' + (s.name === systemName ? "on" : "") + '" data-sys="' + esc(s.name) + '">' + esc(s.name) + "</button>";
  }).join("");
  document.querySelectorAll("#sys-tabs [data-sys]").forEach(function (b) {
    b.onclick = function () {
      var nextSys = b.dataset.sys;
      if (nextSys === systemName) return;
      systemLastPage[systemName] = page;
      systemName = nextSys;
      page = systemLastPage[systemName] || defaultPageForSystem(systemName);
      render();
    };
  });
  document.getElementById("menu").innerHTML = menuHtml();
  document.querySelectorAll("#menu [data-group]").forEach(function (b) {
    b.onclick = function () {
      var name = b.dataset.group;
      var item = currentSystem().menus.filter(function (m) { return m.name === name; })[0];
      if (item && item.children && item.children.length) menuOpen[systemName + "/" + name] = !menuOpen[systemName + "/" + name];
      else page = pageKey("", name);
      render();
    };
  });
  document.querySelectorAll("#menu [data-nest]").forEach(function (b) {
    b.onclick = function (ev) {
      ev.stopPropagation();
      var key = systemName + "/" + b.dataset.parent + "/" + b.dataset.nest;
      menuOpen[key] = !menuOpen[key];
      render();
    };
  });
  document.querySelectorAll("#menu [data-name]").forEach(function (b) {
    b.onclick = function () { page = pageKey(b.dataset.parent, b.dataset.name); render(); };
  });
  document.getElementById("pagetab").innerHTML = "<span>" + esc(pageLabel()) + "</span>";
  document.getElementById("content").onclick = null;
  if (page === "agent-tools") {
    if (window.AGENT_TOOL_PAGES && window.AGENT_TOOL_PAGES["agent-tools"]) window.AGENT_TOOL_PAGES["agent-tools"].render();
    else document.getElementById("content").innerHTML = '<div class="pad"><div class="card"><p class="hint">智能体工具管理模拟脚本未加载。</p></div></div>';
  }
  else if (page === "content") renderCanvas();
  else if (page === "abc-bank") { if (window.renderAbcBankPage) window.renderAbcBankPage(); else document.getElementById("content").innerHTML = '<div class="pad"><div class="card"><p class="hint">练题库脚本未加载。</p></div></div>'; }
  else if (page === "ping-bank") renderPingBankPage();
  else if (page === "learning-record") renderLearningRecordPage();
  else if (page.indexOf("ai-") === 0 && window.AI_ADMIN_PAGES && window.AI_ADMIN_PAGES[page]) {
    var aiRoot = document.getElementById("content");
    aiRoot.innerHTML = window.AI_ADMIN_PAGES[page].render();
    if (window.AI_ADMIN_PAGES[page].bind) window.AI_ADMIN_PAGES[page].bind(aiRoot);
  }
  else if (page === "product-category") renderCategoryPage();
  else if (page === "live-room-list") { if (window.renderLiveRoomPage) window.renderLiveRoomPage(); }
  else if (page === "short-video-list") { if (window.renderShortVideoPage) window.renderShortVideoPage(); }
  else if (page === "column-list") { if (window.renderColumnPage) window.renderColumnPage(); }
  else if (page === "course-product") renderCourseProductPage();
  else if (page === "sales" || page === "qc-offline" || page === "qc-online") document.getElementById("content").innerHTML = '<div class="pad"><div class="card"><h1 style="margin:0 0 8px;font-size:16px">' + esc(pageLabel()) + '</h1><p class="hint">列表页沿用现有后台。导学师的配置在内容配置。</p></div></div>';
  else document.getElementById("content").innerHTML = '<div class="pad"><div class="card"><h1 style="margin:0 0 8px;font-size:16px">' + esc(pageLabel()) + '</h1><p class="hint">这个菜单沿用现有后台页面。这里先把菜单和整体框架复刻出来。</p></div></div>';
  renderChrome();
}

function renderCanvas() {
  layout();
  var issues = problems();
  var frozen = historyOpen ? " frozen" : "";
  var drawer = drawerOpen ? '<aside class="panel" id="panel"></aside>' : "";
  document.getElementById("content").innerHTML = '<div class="studio"><div class="board' + frozen + '" id="board"><div class="plane" id="plane"></div>' + toolbarHtml() + canvasBarHtml() + historyHtml() + '<div class="canvas-tip">空白处按住拖动平移画布 · 选中容器后按 Enter 删除</div></div>' + drawer + "</div>";
  var plane = document.getElementById("plane");
  var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "edges");
  plane.appendChild(svg);
  chapters.forEach(function (c) { plane.appendChild(makeChapter(c)); });
  drawEdges(svg);
  syncWorld();
  if (selectedEdge) plane.appendChild(makeEdgeDelete(selectedEdge));
  if (notice || flash) {
    var toast = document.createElement("div");
    toast.className = notice ? "toast ok" : "toast";
    toast.textContent = notice || flash;
    if (notice) notice = "";
    plane.appendChild(toast);
  }
  if (drawerOpen) document.getElementById("panel").innerHTML = panelHtml(issues);
  bindPanel();
  renderChrome();
  document.getElementById("board").onclick = function (e) {
    if (e.target.closest && e.target.closest(".add-pop, .bigadd, .canvas-bar, .history, .del-chip")) return;
    var closeAdd = adderOpen;
    var clearEdge = (e.target.id === "board" || e.target.id === "plane") && (selectedEdge || linkFrom);
    if (!closeAdd && !clearEdge) return;
    if (closeAdd) adderOpen = false;
    if (clearEdge) { selectedEdge = null; linkFrom = null; }
    renderCanvas();
  };
}

function makeChapter(c) {
  var el = document.createElement("div");
  var on = selected && selected.kind === "chapter" && selected.id === c.id ? " selected" : "";
  el.className = "chapter" + on;
  el.style.cssText = "left:" + c.x + "px;top:" + c.y + "px;width:" + c.w + "px;height:" + c.h + "px";
  var hotIn = "";
  var hotOut = linkFrom && linkFrom.kind === "chapter" && linkFrom.id === c.id ? " hot" : "";
  var mid = c.h / 2;
  var plist = orderedParts(c.id);
  el.innerHTML = '<div class="cap"><i>章</i><span>' + esc(c.name) + '</span></div>'
    + (plist.length ? "" : '<div class="empty-part">还没有循环。点 +，或从左侧添加「循环」。</div>')
    + '<span class="port in' + hotIn + '" data-dir="in" data-kind="chapter" data-id="' + c.id + '" style="top:' + mid + 'px"></span>'
    + '<span class="port out' + hotOut + '" data-dir="out" data-kind="chapter" data-id="' + c.id + '" style="top:' + mid + 'px"></span>'
    + '<button class="plus" type="button" title="在这一章里加一个循环" style="left:' + (c.w / 2 - 12) + "px;top:" + (c.h - 30) + 'px">+</button>'
    + (on ? '<button class="del-chip" type="button" title="删除（Enter）">×</button>' : "");
  el.appendChild(makePartEdges(c));
  bindDelChip(el);
  plist.forEach(function (p) { el.appendChild(makePart(p, c)); });
  el.onmousedown = function (e) {
    if (e.target.closest(".part") || e.target.closest(".node") || e.target.closest(".port") || e.target.closest(".plus") || e.target.closest(".entry") || e.target.closest(".del-chip")) return;
    startDrag(e, c, el);
  };
  el.querySelector(".plus").onclick = function (e) {
    e.stopPropagation();
    addPart(c.id);
  };
  el.onclick = function (e) {
    if (e.target.closest(".port") || e.target.closest(".plus") || e.target.closest(".part") || e.target.closest(".node") || e.target.closest(".del-chip")) return;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    selected = { kind: "chapter", id: c.id };
    selectedEdge = null;
    renderCanvas();
  };
  return el;
}

function makePart(p, c) {
  var el = document.createElement("div");
  var on = selected && selected.kind === "part" && selected.id === p.id ? " selected" : "";
  el.className = "part" + on;
  el.style.cssText = "left:" + (p.x - c.x) + "px;top:" + (p.y - c.y) + "px;width:" + p.w + "px;height:" + p.h + "px";
  var inside = orderedNodes(p.id);
  var rowY = NODE_ROW + NODE_H / 2;
  var plusLeft = inside.length ? ((inside[inside.length - 1].x - p.x) + NODE_W + 18) : 48;
  var hotIn = "";
  var hotOut = linkFrom && linkFrom.kind === "part" && linkFrom.id === p.id ? " hot" : "";
  el.innerHTML = '<div class="part-cap"><i>循</i><span class="part-name">' + esc(p.name) + '</span></div>'
    + '<span class="entry" style="left:10px;top:' + rowY + 'px">始</span>'
    + '<span class="port in' + hotIn + '" data-dir="in" data-kind="part" data-id="' + p.id + '" style="left:50%;top:0;right:auto;margin-left:-6px"></span>'
    + '<span class="port out' + hotOut + '" data-dir="out" data-kind="part" data-id="' + p.id + '" style="left:50%;top:100%;right:auto;margin-left:-6px"></span>'
    + '<button class="plus" type="button" title="在这一循环里加一个学节点" style="left:' + plusLeft + "px;top:" + (rowY - 12) + 'px">+</button>'
    + (on ? '<button class="del-chip" type="button" title="删除（Enter）">×</button>' : "");
  el.appendChild(makeNodeEdges(p));
  bindDelChip(el);
  inside.forEach(function (n) { el.appendChild(makeNode(n, p)); });
  el.onmousedown = function (e) { e.stopPropagation(); };
  el.querySelector(".plus").onclick = function (e) {
    e.stopPropagation();
    addNode(p.id);
  };
  el.onclick = function (e) {
    if (e.target.closest(".port") || e.target.closest(".plus") || e.target.closest(".node") || e.target.closest(".del-chip")) return;
    e.stopPropagation();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    selected = { kind: "part", id: p.id };
    selectedEdge = null;
    renderCanvas();
  };
  return el;
}

function makeNode(n, host) {
  var el = document.createElement("div");
  var cls = n.type === "练" ? "lian" : n.type === "评" ? "ping" : "xue";
  var on = selected && selected.kind === "node" && selected.id === n.id ? " selected" : "";
  el.className = "node " + cls + on;
  el.style.left = (n.x - host.x) + "px";
  el.style.top = (n.y - host.y) + "px";
  var extra = n.type === "练" ? (n.tool || "未选工具") : n.type === "学" ? ((n.learnKind || "未选类型") + (n.targetName ? " · " + n.targetName : "")) : (n.pingQuestionIds && n.pingQuestionIds.length ? n.pingQuestionIds.length + " 题 · 满血 +" + (n.pingReward || 10) + " 积分" : "还没从评题库选题");
  if (n.type === "练" && n.tool === "ABC对练") {
    var abs = (window.ABC_ADMIN && window.ABC_ADMIN.allGroups) ? window.ABC_ADMIN.allGroups() : [];
    var abg = abs.filter(function (g) { return g.id === n.abcGroup; })[0];
    extra = "ABC对练 · " + (abg ? abg.name : (n.abcGroup || "未选练习组")) + " · " + (n.abcCaseId || "未选案例");
  }
  var hot = linkFrom && linkFrom.kind === "node" && linkFrom.id === n.id ? " hot" : "";
  el.innerHTML = '<div class="hd"><span class="mark">' + n.type + '</span><span class="name">' + esc(n.desc || "未命名节点") + '</span></div>'
    + '<div class="sub">' + esc(extra) + " · 反复学习" + esc(n.repeat) + "</div>"
    + '<span class="port in" data-dir="in" data-kind="node" data-id="' + n.id + '"></span>'
    + '<span class="port out' + hot + '" data-dir="out" data-kind="node" data-id="' + n.id + '"></span>'
    + (on ? '<button class="del-chip" type="button" title="删除（Enter）">×</button>' : "");
  bindDelChip(el);
  el.onclick = function (e) {
    if (e.target.classList.contains("port") || e.target.closest(".del-chip")) return;
    e.stopPropagation();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    selected = { kind: "node", id: n.id };
    selectedEdge = null;
    renderCanvas();
  };
  return el;
}
function bindDelChip(el) {
  var chip = el.querySelector(".del-chip");
  if (!chip) return;
  chip.onmousedown = function (e) { e.stopPropagation(); };
  chip.onclick = function (e) {
    e.stopPropagation();
    e.preventDefault();
    deleteSelection();
  };
}

function pointOnPlane(e) {
  var plane = document.getElementById("plane");
  var rect = plane.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}
function clampView() {
  var board = document.getElementById("board");
  if (!board) return;
  var bw = board.clientWidth || 800, bh = board.clientHeight || 600;
  var minX = Math.min(0, bw - world.w), maxX = 80;
  var minY = Math.min(0, bh - world.h), maxY = 80;
  if (view.x < minX) view.x = minX;
  if (view.x > maxX) view.x = maxX;
  if (view.y < minY) view.y = minY;
  if (view.y > maxY) view.y = maxY;
}
function applyView() {
  var plane = document.getElementById("plane");
  var board = document.getElementById("board");
  if (!plane || !board) return;
  clampView();
  plane.style.transform = "translate(" + view.x + "px," + view.y + "px)";
  board.style.backgroundPosition = view.x + "px " + view.y + "px";
}
function syncWorld() {
  var board = document.getElementById("board");
  var plane = document.getElementById("plane");
  if (!board || !plane) return;
  var bw = board.clientWidth || 800, bh = board.clientHeight || 600;
  var maxX = 0, maxY = 0;
  chapters.forEach(function (c) { maxX = Math.max(maxX, (c.x || 0) + (c.w || 460)); maxY = Math.max(maxY, (c.y || 0) + (c.h || 140)); });
  nodes.forEach(function (n) { maxX = Math.max(maxX, (n.x || 0) + NODE_W); maxY = Math.max(maxY, (n.y || 0) + NODE_H); });
  world.w = Math.max(bw * WORLD_SCALE, maxX + 360);
  world.h = Math.max(bh * WORLD_SCALE, maxY + 360);
  plane.style.width = world.w + "px";
  plane.style.height = world.h + "px";
  applyView();
}
function startPan(e) {
  if (historyOpen || !document.getElementById("board")) return;
  if (e.button !== 0 && e.button !== 1) return;
  e.preventDefault();
  e.stopPropagation();
  panDrag = { sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y, moved: false };
  suppressClick = false;
  var board = document.getElementById("board");
  if (board) board.classList.add("panning");
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
document.addEventListener("mousedown", function (e) {
  if (historyOpen) return;
  var t = e.target;
  if (!t || !t.closest) return;
  if (t.closest(".panel, .canvas-bar, .toolrail, .add-pop, .history, .del-chip, .plus, .port")) return;
  var board = document.getElementById("board");
  if (!board || !board.contains(t)) return;
  var blank = t.id === "board" || t.id === "plane" || (t.tagName && t.tagName.toLowerCase() === "svg" && t.classList.contains("edges"));
  if (e.button === 1 || (e.button === 0 && (spaceDown || blank))) startPan(e);
}, true);
document.addEventListener("click", function (e) {
  if (!suppressClick) return;
  suppressClick = false;
  e.stopPropagation();
  e.preventDefault();
}, true);
document.addEventListener("wheel", function (e) {
  if (historyOpen) return;
  var t = e.target;
  if (!t || !t.closest) return;
  var board = document.getElementById("board");
  if (!board || !board.contains(t)) return;
  if (t.closest(".canvas-bar, .toolrail, .add-pop, .history")) return;
  if (e.ctrlKey) return;
  view.x -= e.deltaX;
  view.y -= e.deltaY;
  applyView();
  e.preventDefault();
}, { passive: false });
window.addEventListener("resize", function () {
  if (document.getElementById("plane")) syncWorld();
});
function startDrag(e, item, el) {
  if (historyOpen || panDrag || spaceDown || e.button !== 0) return;
  e.preventDefault();
  e.stopPropagation();
  var p = pointOnPlane(e);
  drag = { item: item, el: el, dx: p.x - item.x, dy: p.y - item.y };
}

document.addEventListener("mousemove", function (e) {
  if (panDrag) {
    var pdx = e.clientX - panDrag.sx, pdy = e.clientY - panDrag.sy;
    if (Math.abs(pdx) > 3 || Math.abs(pdy) > 3) panDrag.moved = true;
    view.x = panDrag.vx + pdx;
    view.y = panDrag.vy + pdy;
    applyView();
    return;
  }
  if (!drag) return;
  var p = pointOnPlane(e);
  drag.item.x = Math.max(16, p.x - drag.dx);
  drag.item.y = Math.max(16, p.y - drag.dy);
  drag.el.style.left = drag.item.x + "px";
  drag.el.style.top = drag.item.y + "px";
  layout();
  var svg = document.querySelector("#plane > svg.edges");
  if (!svg) return;
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  drawEdges(svg);
  var old = document.querySelector(".edge-del");
  if (old) old.remove();
  if (selectedEdge) document.getElementById("plane").appendChild(makeEdgeDelete(selectedEdge));
});
document.addEventListener("mouseup", function () {
  if (panDrag) {
    var moved = panDrag.moved;
    panDrag = null;
    var pb = document.getElementById("board");
    if (pb && !spaceDown) pb.classList.remove("panning");
    if (moved) {
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 0);
    }
  }
  drag = null;
});

function deleteSelection() {
  if (historyOpen) return;
  if (selectedEdge) { removeEdge(selectedEdge); return; }
  if (!selected) return;
  if (selected.kind === "chapter") {
    var chapter = byId(chapters, selected.id);
    if (!chapter) return;
    if (chapters.length <= 1) {
      flash = "至少保留一个章节";
      renderCanvas();
      return;
    }
    var wasFirst = !!chapter.first;
    var ids = nodesIn(chapter.id).map(function (n) { return n.id; });
    var pids = partsIn(chapter.id).map(function (p) { return p.id; });
    nodes = nodes.filter(function (n) { return n.chapterId !== chapter.id; });
    edges = edges.filter(function (e) { return ids.indexOf(e.from) < 0 && ids.indexOf(e.to) < 0; });
    parts = parts.filter(function (p) { return p.chapterId !== chapter.id; });
    partEdges = partEdges.filter(function (e) { return pids.indexOf(e.from) < 0 && pids.indexOf(e.to) < 0; });
    chapters = chapters.filter(function (c) { return c.id !== chapter.id; });
    chapterEdges = chapterEdges.filter(function (e) { return e.from !== chapter.id && e.to !== chapter.id; });
    if (wasFirst && chapters.length) {
      chapters[0].first = true;
      chapters[0].unlock = "none";
      chapters[0].productId = "";
    }
    flash = "";
  } else if (selected.kind === "part") removePart(selected.id);
  else removeNode(selected.id);
  selected = null;
  renderCanvas();
}
document.addEventListener("keydown", function (e) {
  if (historyOpen) return;
  if (e.code === "Space") {
    var spaceTag = document.activeElement && document.activeElement.tagName;
    if (spaceTag !== "INPUT" && spaceTag !== "TEXTAREA" && spaceTag !== "SELECT") {
      spaceDown = true;
      var sb = document.getElementById("board");
      if (sb) sb.classList.add("panning");
      e.preventDefault();
    }
    return;
  }
  if (e.key !== "Enter" && e.key !== "Delete" && e.key !== "Backspace") return;
  if (!selectedEdge && !selected) return;
  var tag = document.activeElement && document.activeElement.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON") return;
  e.preventDefault();
  deleteSelection();
});
document.addEventListener("keyup", function (e) {
  if (e.code !== "Space") return;
  spaceDown = false;
  var sb = document.getElementById("board");
  if (sb && !panDrag) sb.classList.remove("panning");
});

function nodeAnchor(n, side) {
  return { x: n.x + (side === "out" ? NODE_W : 0), y: n.y + NODE_H / 2 };
}
function chapterAnchor(c, side) {
  return { x: c.x + (side === "out" ? c.w : 0), y: c.y + c.h / 2 };
}
function makePartEdges(c) {
  var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "inner-edges");
  partEdges.forEach(function (e) {
    var a = byId(parts, e.from), b = byId(parts, e.to);
    if (!a || !b || a.chapterId !== c.id || b.chapterId !== c.id) return;
    addPath(svg, { x: (a.x - c.x) + a.w / 2, y: (a.y - c.y) + a.h }, { x: (b.x - c.x) + b.w / 2, y: b.y - c.y }, { kind: "part", from: e.from, to: e.to });
  });
  return svg;
}
function makeNodeEdges(p) {
  var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "inner-edges");
  var first = orderedNodes(p.id)[0];
  if (first) {
    addPath(svg, { x: 24, y: (first.y - p.y) + NODE_H / 2 }, { x: first.x - p.x, y: (first.y - p.y) + NODE_H / 2 }, null);
  }
  edges.forEach(function (e) {
    var a = byId(nodes, e.from), b = byId(nodes, e.to);
    if (!a || !b || a.partId !== p.id || b.partId !== p.id) return;
    addPath(svg, { x: (a.x - p.x) + NODE_W, y: (a.y - p.y) + NODE_H / 2 }, { x: b.x - p.x, y: (b.y - p.y) + NODE_H / 2 }, { kind: "node", from: e.from, to: e.to });
  });
  return svg;
}
function bend(a, b) {
  var vertical = Math.abs(b.y - a.y) >= Math.abs(b.x - a.x);
  if (vertical) {
    var dy = Math.min(48, Math.abs(b.y - a.y) / 2);
    var dir = b.y >= a.y ? 1 : -1;
    return { c1x: a.x, c1y: a.y + dy * dir, c2x: b.x, c2y: b.y - dy * dir };
  }
  var dx = Math.max(48, Math.abs(b.x - a.x) / 2);
  return { c1x: a.x + dx, c1y: a.y, c2x: b.x - dx, c2y: b.y };
}
function curve(a, b) {
  var c = bend(a, b);
  return "M" + a.x + " " + a.y + " C " + c.c1x + " " + c.c1y + ", " + c.c2x + " " + c.c2y + ", " + b.x + " " + b.y;
}
function midPoint(a, b) {
  var c = bend(a, b);
  var t = 0.5, u = 0.5;
  return {
    x: u * u * u * a.x + 3 * u * u * t * c.c1x + 3 * u * t * t * c.c2x + t * t * t * b.x,
    y: u * u * u * a.y + 3 * u * u * t * c.c1y + 3 * u * t * t * c.c2y + t * t * t * b.y
  };
}

function drawEdges(svg) {
  chapterEdges.forEach(function (e) {
    var a = byId(chapters, e.from), b = byId(chapters, e.to);
    if (!a || !b) return;
    addPath(svg, chapterAnchor(a, "out"), chapterAnchor(b, "in"), { kind: "chapter", from: e.from, to: e.to });
  });
}

function addPath(svg, a, b, edge) {
  var d = curve(a, b);
  var on = edge && selectedEdge && selectedEdge.kind === edge.kind && selectedEdge.from === edge.from && selectedEdge.to === edge.to;
  if (edge) {
    var hit = document.createElementNS("http://www.w3.org/2000/svg", "path");
    hit.setAttribute("d", d);
    hit.setAttribute("fill", "none");
    hit.setAttribute("stroke", "transparent");
    hit.setAttribute("stroke-width", "16");
    hit.setAttribute("class", "hit");
    hit.onclick = function (ev) {
      ev.stopPropagation();
      selectedEdge = edge;
      selected = null;
      linkFrom = null;
      drawerOpen = true;
      renderCanvas();
    };
    svg.appendChild(hit);
  }
  var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", on ? "#155eef" : "#98a2b3");
  path.setAttribute("stroke-width", on ? "2.5" : "2");
  path.style.pointerEvents = "none";
  svg.appendChild(path);
}

function edgeEnds(edge) {
  if (edge.kind === "node") {
    var a = byId(nodes, edge.from), b = byId(nodes, edge.to);
    if (!a || !b) return null;
    return [nodeAnchor(a, "out"), nodeAnchor(b, "in")];
  }
  if (edge.kind === "part") {
    var pa = byId(parts, edge.from), pb = byId(parts, edge.to);
    if (!pa || !pb) return null;
    return [{ x: pa.x + pa.w / 2, y: pa.y + pa.h }, { x: pb.x + pb.w / 2, y: pb.y }];
  }
  var ca = byId(chapters, edge.from), cb = byId(chapters, edge.to);
  if (!ca || !cb) return null;
  return [chapterAnchor(ca, "out"), chapterAnchor(cb, "in")];
}

function makeEdgeDelete(edge) {
  var ends = edgeEnds(edge);
  var btn = document.createElement("button");
  btn.className = "edge-del";
  btn.type = "button";
  btn.textContent = "删除";
  if (!ends) return btn;
  var mid = midPoint(ends[0], ends[1]);
  btn.style.left = mid.x + "px";
  btn.style.top = mid.y + "px";
  btn.onclick = function (e) {
    e.stopPropagation();
    removeEdge(edge);
  };
  return btn;
}

function tailId(pid) {
  var list = orderedNodes(pid);
  if (!list.length) return null;
  for (var i = list.length - 1; i >= 0; i--) {
    if (!outsOf(list[i].id).length) return list[i].id;
  }
  return list[list.length - 1].id;
}
function tailPartId(cid) {
  var list = orderedParts(cid);
  if (!list.length) return null;
  for (var i = list.length - 1; i >= 0; i--) {
    if (!partOuts(list[i].id).length) return list[i].id;
  }
  return list[list.length - 1].id;
}

function addNode(pid, type) {
  var part = byId(parts, pid);
  if (!part) {
    adderOpen = false;
    flash = "先在这一章里加一个循环";
    renderCanvas();
    return;
  }
  type = type || "学";
  var from = tailId(pid);
  var id = "n" + Date.now();
  nodes.push({ id: id, chapterId: part.chapterId, partId: pid, type: type, learnKind: type === "学" ? "直播间" : "", tool: type === "练" ? "情绪词" : "", questionIds: [], desc: "", repeat: "是" });
  adderOpen = false;
  if (from) {
    var old = outsOf(from)[0];
    edges = edges.filter(function (e) { return e.from !== from; });
    edges.push({ from: from, to: id });
    if (old && old.to !== id) edges.push({ from: id, to: old.to });
  }
  selected = { kind: "node", id: id };
  selectedEdge = null;
  linkFrom = null;
  flash = "";
  pushFollowing(part.chapterId);
  renderCanvas();
}

function addPart(cid) {
  var from = tailPartId(cid);
  var id = "pt" + Date.now();
  parts.push({ id: id, chapterId: cid, name: "新循环" });
  adderOpen = false;
  if (from) partEdges.push({ from: from, to: id });
  selected = { kind: "part", id: id };
  selectedEdge = null;
  linkFrom = null;
  flash = "";
  pushFollowing(cid);
  renderCanvas();
}

function removePart(id) {
  nodesInPart(id).map(function (n) { return n.id; }).forEach(removeNode);
  var incoming = partEdges.filter(function (e) { return e.to === id; });
  var outgoing = partEdges.filter(function (e) { return e.from === id; });
  partEdges = partEdges.filter(function (e) { return e.from !== id && e.to !== id; });
  if (incoming.length === 1 && outgoing.length === 1 && incoming[0].from !== outgoing[0].to) {
    partEdges.push({ from: incoming[0].from, to: outgoing[0].to });
  }
  parts = parts.filter(function (p) { return p.id !== id; });
}

function addChapter() {
  var id = "c" + Date.now();
  var anchor = byId(chapters, currentChapterId());
  var x = anchor ? anchor.x + (anchor.w || 320) + CHAPTER_GAP : 48;
  var y = anchor ? anchor.y : CHAPTER_Y;
  chapters.push({ id: id, name: "新章节", unlock: "course", productId: "", x: x, y: y, first: false });
  adderOpen = false;
  var tails = chapters.filter(function (c) { return c.id !== id && !chapterOuts(c.id).length; });
  if (tails.length === 1) chapterEdges.push({ from: tails[0].id, to: id });
  selected = { kind: "chapter", id: id };
  selectedEdge = null;
  flash = "";
  pushFollowing(id);
  renderCanvas();
}

function removeNode(id) {
  var incoming = edges.filter(function (e) { return e.to === id; });
  var outgoing = edges.filter(function (e) { return e.from === id; });
  edges = edges.filter(function (e) { return e.from !== id && e.to !== id; });
  if (incoming.length === 1 && outgoing.length === 1 && incoming[0].from !== outgoing[0].to) {
    edges.push({ from: incoming[0].from, to: outgoing[0].to });
  }
  nodes = nodes.filter(function (n) { return n.id !== id; });
}

function removeEdge(edge) {
  if (edge.kind === "node") edges = edges.filter(function (e) { return !(e.from === edge.from && e.to === edge.to); });
  else if (edge.kind === "part") partEdges = partEdges.filter(function (e) { return !(e.from === edge.from && e.to === edge.to); });
  else chapterEdges = chapterEdges.filter(function (e) { return !(e.from === edge.from && e.to === edge.to); });
  selectedEdge = null;
  flash = "";
  renderCanvas();
}

function currentChapterId() {
  if (selected && selected.kind === "chapter") return selected.id;
  if (selected && selected.kind === "part") {
    var part = byId(parts, selected.id);
    if (part) return part.chapterId;
  }
  if (selected && selected.kind === "node") {
    var n = byId(nodes, selected.id);
    if (n) return n.chapterId;
  }
  return chapters[0] && chapters[0].id;
}
function currentPartId() {
  if (selected && selected.kind === "part") return selected.id;
  if (selected && selected.kind === "node") {
    var node = byId(nodes, selected.id);
    if (node) return node.partId;
  }
  var list = orderedParts(currentChapterId());
  return list.length ? list[list.length - 1].id : "";
}

function canvasBarHtml() {
  if (historyOpen) {
    return '<div class="canvas-bar"><button class="btn primary" id="restore" type="button"' + (previewId === "draft" ? " disabled" : "") + '>恢复</button><button class="btn" id="exit-history" type="button">退出版本历史</button></div>';
  }
  return '<div class="canvas-bar"><button class="btn" id="reset-view" type="button" title="把画布视图复位到左上角">复位视图</button><button class="btn" id="toggle-drawer" type="button">' + (drawerOpen ? "收起配置" : "展开配置") + '</button><button class="btn primary" id="publish" type="button">发布更新</button><button class="btn iconbtn" id="open-history" type="button" title="历史版本">' + CLOCK_ICON + "</button></div>";
}
function toolbarHtml() {
  var off = historyOpen ? " disabled" : "";
  var pop = adderOpen && !historyOpen ? '<div class="add-pop"><input id="add-q" placeholder="搜索"><div id="add-list"></div></div>' : "";
  return '<div class="toolrail"><button class="bigadd" type="button" id="add-main" title="添加"' + off + ">" + PLUS_ICON + "</button></div>" + pop;
}
function paintAdder(word) {
  var list = document.getElementById("add-list");
  if (!list) return;
  var items = [
    { group: "章节", kind: "chapter", name: "章节", note: "一条学习路径上的一章", color: "#0e7490", mark: "章" },
    { group: "循环", kind: "part", name: "循环", note: "加进当前章节，里面再放学练评", color: "#7a5af8", mark: "循" },
    { group: "节点", kind: "node", type: "学", name: "学", note: "直播、线上课程、短视频", color: "#155eef", mark: "学" },
    { group: "节点", kind: "node", type: "练", name: "练", note: "情绪词、四方格等工具", color: "#079455", mark: "练" },
    { group: "节点", kind: "node", type: "评", name: "评", note: "这一段里的测评", color: "#dc6803", mark: "评" }
  ];
  var html = "";
  var last = "";
  items.forEach(function (item) {
    if (word && item.name.indexOf(word) < 0 && item.group.indexOf(word) < 0 && item.note.indexOf(word) < 0) return;
    if (item.group !== last) {
      html += '<div class="add-label">' + item.group + "</div>";
      last = item.group;
    }
    html += '<button class="add-item" type="button" data-kind="' + item.kind + '" data-type="' + (item.type || "") + '" style="box-shadow:inset 3px 0 0 ' + item.color + '"><i style="background:' + item.color + '">' + item.mark + "</i><span>" + item.name + "<small>" + item.note + "</small></span></button>";
  });
  list.innerHTML = html || '<p class="hint">没有匹配的内容</p>';
  list.querySelectorAll(".add-item").forEach(function (btn) {
    btn.onclick = function (e) {
      e.stopPropagation();
      if (btn.dataset.kind === "chapter") addChapter();
      else if (btn.dataset.kind === "part") {
        var cid = currentChapterId();
        if (cid) addPart(cid);
      } else {
        var pid = currentPartId();
        if (pid) addNode(pid, btn.dataset.type);
        else {
          adderOpen = false;
          flash = "先在这一章里加一个循环";
          renderCanvas();
        }
      }
    };
  });
}
function historyHtml() {
  if (!historyOpen) return "";
  var rows = '<button class="ver' + (previewId === "draft" ? " on" : "") + '" type="button" data-ver="draft"><i></i><div><b>当前草稿</b><p>正在编辑的内容</p></div></button>';
  versions.forEach(function (v, i) {
    rows += '<button class="ver' + (previewId === v.id ? " on" : "") + '" type="button" data-ver="' + v.id + '"><i></i><div><b>' + esc(v.name) + (i === 0 ? '<span class="tag">最新</span>' : "") + "</b><p>" + esc(v.note) + "</p><small>" + esc(v.time) + " · " + esc(v.author) + "</small></div></button>";
  });
  if (!versions.length) rows += '<p class="hint" style="padding:0 16px 16px">还没有发布过。发布更新后会出现在这里。</p>';
  return '<div class="history"><div class="history-card"><div class="history-hd"><span>版本</span><button class="btn iconbtn" id="exit-history-x" type="button">×</button></div>' + rows + "</div></div>";
}
function capture() {
  return JSON.parse(JSON.stringify({ chapters: chapters, parts: parts, nodes: nodes, edges: edges, partEdges: partEdges, chapterEdges: chapterEdges, selected: selected }));
}
function restoreState(data) {
  var copy = JSON.parse(JSON.stringify(data));
  chapters = copy.chapters;
  parts = copy.parts || [];
  nodes = copy.nodes;
  edges = copy.edges;
  partEdges = copy.partEdges || [];
  chapterEdges = copy.chapterEdges;
  selected = copy.selected;
  selectedEdge = null;
  linkFrom = null;
}
function stamp() {
  var d = new Date();
  function p(n) { return (n < 10 ? "0" : "") + n; }
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
}
function renderChrome() {
  var box = document.getElementById("top-actions");
  if (!box) return;
  var localHost = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === "file:";
  var featureHref = localHost ? "http://127.0.0.1:8877/features.html" : "../6q-tutor-app/features.html";
  box.innerHTML = '<a class="top-feature-link" href="' + featureHref + '" target="_blank" rel="noreferrer">← 回到功能清单</a><span class="who">管理员</span>';
}
function publish() {
  var list = problems();
  if (list.length) { flash = list[0]; notice = ""; renderCanvas(); return; }
  versions.unshift({ id: "v" + Date.now(), name: "发布 " + stamp(), note: chapters.map(function (c) { return c.name; }).join("、"), time: stamp(), author: "管理员", data: capture() });
  flash = "";
  notice = "已发布更新";
  renderCanvas();
}
function openHistory() {
  if (!historyOpen) draftBackup = capture();
  historyOpen = true;
  previewId = "draft";
  renderCanvas();
}
function exitHistory() {
  if (draftBackup) restoreState(draftBackup);
  draftBackup = null;
  historyOpen = false;
  previewId = "draft";
  renderCanvas();
}
function restoreVersion() {
  if (!historyOpen || previewId === "draft") return;
  draftBackup = null;
  historyOpen = false;
  previewId = "draft";
  notice = "已恢复这个版本";
  renderCanvas();
}
function showVersion(id) {
  previewId = id;
  if (id === "draft") { if (draftBackup) restoreState(draftBackup); }
  else {
    var v = byId(versions, id);
    if (v) restoreState(v.data);
  }
  renderCanvas();
}
function learnPickerHtml(n, lock) {
  var source = (window.CONTENT_CATALOG && window.CONTENT_CATALOG.learnSource) ? window.CONTENT_CATALOG.learnSource(n.learnKind) : LEARN_SOURCES[n.learnKind];
  if (!source) return "";
  var pickLabel = source.pickLabel || ("选择" + n.learnKind);
  var head = source.columns.map(function (name) { return "<th>" + esc(name) + "</th>"; }).join("");
  var body = source.rows.map(function (row) {
    var on = n.targetId === row.id ? " on" : "";
    return '<tr class="' + on.trim() + '" data-pick="' + esc(row.id) + '" data-label="' + esc(row.label) + '" data-search="' + esc(row.cells.join(" ")) + '">' + row.cells.map(function (cell) { return "<td>" + esc(cell) + "</td>"; }).join("") + "</tr>";
  }).join("");
  return '<label>' + esc(pickLabel) + '</label><input id="f-pick-q" placeholder="搜索"' + lock + '><p class="hint">来自「' + esc(source.module) + '」。字段和状态与该模块列表 ' + esc(source.api) + ' 一致；未拥有该商品资格进商品详情页，拥有对应产品资格进学习详情页。</p><div class="pick-wrap"><table class="pick-table"><thead><tr>' + head + "</tr></thead><tbody>" + body + "</tbody></table></div>";
}
function productPickerHtml(c, lock) {
  var q = chapterProductQuery;
  var picked = PRODUCTS.filter(function (p) { return p.id === c.productId; })[0];
  var html = '<label>选择课程产品</label><div class="picked">';
  if (picked) {
    var cat = categoryById(picked.productCategoryId);
    html += '<b>已选产品</b><p>产品编码：' + esc(picked.code) + '</p><p>产品名称：' + esc(picked.name) + '</p><p>产品分类：' + esc(cat ? cat.fullName : "") + '</p><p>产品状态：' + (picked.status === 1 ? "启用" : "禁用") + '</p>';
    if (!lock) html += '<button class="btn" id="clear-product" type="button">清除</button>';
  } else {
    html += '<p class="hint">还没有选择。下表默认返回全部课程产品，单选一条。</p>';
  }
  html += '</div><div class="filters">';
  html += '<div class="filter"><span>产品名称</span><input id="ch-name" placeholder="请输入产品名称" value="' + esc(q.name) + '"' + lock + '></div>';
  html += '<div class="filter"><span>产品编码</span><input id="ch-code" placeholder="请输入产品编码" value="' + esc(q.code) + '"' + lock + '></div>';
  html += '<div class="filter"><span>产品分类</span>' + chapterCategoryFilter(q.productCategoryId, lock) + '</div>';
  html += '<div class="filter-actions"><button class="btn primary" id="ch-search" type="button"' + lock + '>查询</button><button class="btn" id="ch-reset" type="button"' + lock + '>重置</button></div></div>';
  if (q.productCategoryId) {
    var pickedCat = categoryById(q.productCategoryId);
    if (pickedCat) html += '<p class="hint">筛选分类：' + esc(pickedCat.fullName) + scopeHint(pickedCat.id) + '</p>';
  }
  var rows = PRODUCTS.filter(function (p) {
    if (q.name && p.name.indexOf(q.name) < 0) return false;
    if (q.code && p.code.indexOf(q.code) < 0) return false;
    if (q.productCategoryId && categoryDescendants(q.productCategoryId).indexOf(p.productCategoryId) < 0) return false;
    return true;
  });
  html += '<p class="hint">来自「线下课程管理 / 产品管理 / 课程产品」。只能选一个。</p>';
  html += '<div class="pick-wrap"><table class="pick-table"><thead><tr><th></th><th>产品编码</th><th>产品名称</th><th>产品分类</th><th>产品状态</th></tr></thead><tbody>';
  if (!rows.length) html += '<tr><td colspan="5">没有符合筛选的产品</td></tr>';
  rows.forEach(function (p) {
    var cat = categoryById(p.productCategoryId);
    var on = c.productId === p.id;
    html += '<tr class="' + (on ? "on" : "") + '" data-product="' + esc(p.id) + '"><td><input type="radio" name="chapter-product"' + (on ? " checked" : "") + (lock ? " disabled" : "") + '></td><td>' + esc(p.code) + '</td><td>' + esc(p.name) + '</td><td>' + esc(cat ? cat.fullName : "") + '</td><td class="' + (p.status === 1 ? "ok" : "warn") + '">' + (p.status === 1 ? "启用" : "禁用") + '</td></tr>';
  });
  return html + '</tbody></table></div>';
}
function chapterCategoryFilter(selectedId, lock) {
  var picked = categoryById(selectedId);
  var label = picked ? picked.fullName : "请选择产品分类";
  var clear = picked && !lock ? '<button class="link" id="ch-tree-clear" type="button">清除</button>' : "";
  var pop = chapterTreeOpen ? '<div class="tree-pop">' + chapterTreeRows("", 0) + '</div>' : "";
  return '<div class="tree-select"><button class="tree-input" id="ch-tree-btn" type="button"' + lock + '>' + esc(label) + '</button>' + clear + pop + '</div>';
}
function chapterTreeRows(parentId, depth) {
  return categoryChildren(parentId).map(function (c) {
    var kids = categoryChildren(c.id);
    var open = !!chapterTreeExpanded[c.id];
    var arrow = kids.length ? '<button class="link" data-ch-toggle="' + c.id + '" type="button">' + (open ? "▾" : "▸") + '</button>' : '<span class="dot">·</span>';
    var row = '<div class="trow" style="padding-left:' + (8 + depth * 16) + 'px">' + arrow + '<button class="link" data-ch-pick="' + c.id + '" type="button">' + esc(c.name) + (c.status === 2 ? ' <em class="warn">禁用</em>' : "") + '</button></div>';
    return row + (kids.length && open ? chapterTreeRows(c.id, depth + 1) : "");
  }).join("");
}
var SIFANG_BANK = [
  { id: "SF-Q001", code: "SF-Q001", stem: "孩子举着刚画好的画跑过来，你也跟着笑了。这一下，两个人都挺高兴。", answerName: "亲子和谐区", image: "harmony.jpg" },
  { id: "SF-Q002", code: "SF-Q002", stem: "孩子说朋友不和他玩了，低着头很委屈。你觉得这种事很正常，自己并不难受。", answerName: "子女困惑区", image: "child.jpg" },
  { id: "SF-Q003", code: "SF-Q003", stem: "孩子窝在被子里打游戏，玩得很起劲，还说晚上要吃麻辣的再睡。你看着就烦。", answerName: "父母困惑区", image: "parent.jpg" }
];
function sifangPickerHtml(n, lock) {
  var ids = n.questionIds || [];
  var html = '<label>本节点题目</label><p class="hint">从四方格题库勾选。勾选顺序就是学员的做题顺序。每题选项固定是四个区，这里只选题干和场景图。题库文件是 6q-tutor-app/assets/sifang/questions.json。</p>';
  html += "<div>";
  SIFANG_BANK.forEach(function (q) {
    var at = ids.indexOf(q.id);
    html += '<label style="display:flex;gap:8px;align-items:flex-start;margin:8px 0;padding:8px;border:1px solid #eee;border-radius:8px;background:#fff"><input type="checkbox" data-sifang="' + q.id + '"' + (at >= 0 ? " checked" : "") + lock + '><span><b>' + (at >= 0 ? (at + 1) + ". " : "") + esc(q.code) + " · " + esc(q.answerName) + '</b><br><span class="hint">' + esc(q.stem) + '</span><br><span class="hint">场景图 ' + esc(q.image) + "</span></span></label>";
  });
  return html + "</div>";
}

function abcPickerHtml(n, lock) {
  var groups = (window.ABC_ADMIN && window.ABC_ADMIN.getGroups) ? window.ABC_ADMIN.getGroups() : [];
  var cases = (window.ABC_ADMIN && window.ABC_ADMIN.getCases) ? window.ABC_ADMIN.getCases() : [];
  if (!groups.some(function (g) { return g.id === n.abcGroup; }) && groups[0]) n.abcGroup = groups[0].id;
  if (!cases.some(function (c) { return c.id === n.abcCaseId; }) && cases[0]) n.abcCaseId = cases[0].id;
  var html = '<label>练习组（判定维度）</label><select id="f-abc-group"' + lock + '>' + groups.map(function (g) { return '<option value="' + g.id + '"' + (n.abcGroup === g.id ? " selected" : "") + '>' + esc(g.name) + '</option>'; }).join("") + '</select>';
  html += '<p class="hint">一个节点绑定 1 组练习技术 + 1 道案例；学员进入后按 A 表达方 → B 聆听方 → C 观察评判方接力各发言 1 次，3 颗心。</p>';
  html += '<label>案例</label><select id="f-abc-case"' + lock + '>' + cases.map(function (c) { return '<option value="' + c.id + '"' + (n.abcCaseId === c.id ? " selected" : "") + '>' + esc(c.code + " · " + c.speaker + "：" + c.line) + '</option>'; }).join("") + '</select>';
  html += '<p class="hint">案例、判定维度与关键词在 6Q AI → 导学师 → 练题库 维护。</p>';
  return html;
}

function panelHtml(issues) {
  var lock = historyOpen ? " disabled" : "";
  var title = "配置";
  var mark = "";
  if (selectedEdge) title = "连线";
  else if (selected && selected.kind === "chapter") {
    var current = byId(chapters, selected.id);
    title = current ? current.name : "章节";
    mark = '<i class="mark" style="background:#0e7490">章</i>';
  } else if (selected && selected.kind === "part") {
    var currentPart = byId(parts, selected.id);
    title = currentPart ? currentPart.name : "循环";
    mark = '<i class="mark" style="background:#7a5af8">部</i>';
  } else if (selected && selected.kind === "node") {
    var currentNode = byId(nodes, selected.id);
    title = currentNode ? (currentNode.desc || "未命名节点") : "节点";
    var typeColor = !currentNode ? "#155eef" : currentNode.type === "练" ? "#079455" : currentNode.type === "评" ? "#dc6803" : "#155eef";
    mark = '<i class="mark" style="background:' + typeColor + '">' + (currentNode ? currentNode.type : "学") + "</i>";
  }
  var html = '<div class="ph"><div class="ph-title">' + mark + "<span>" + esc(title) + '</span></div><button class="btn iconbtn" id="close-drawer" type="button">×</button></div><div class="pb">';
  html += issues.length ? '<p class="warn">' + esc(issues[0]) + "</p>" : '<p class="ok">可以发布更新</p>';
  if (flash) html += '<p class="warn">' + esc(flash) + "</p>";
  if (selectedEdge) {
    html += '<p class="hint">这条线只表示先后。在画布上点中后按回车删除。</p>';
    return html + "</div>";
  }
  if (!selected) return html + '<p class="hint">点一个章节、循环或节点，在这里填写。添加用画布左边的按钮。</p></div>';
  if (selected.kind === "chapter") {
    var c = byId(chapters, selected.id);
    if (!c) return html + "</div>";
    html += '<label>章节名称</label><input id="f-name" value="' + esc(c.name) + '"' + lock + ">";
    html += '<label>解锁条件</label><select id="f-unlock"' + (c.first || historyOpen ? " disabled" : "") + '><option value="none"' + (c.unlock !== "course" ? " selected" : "") + '>无要求</option><option value="course"' + (c.unlock === "course" ? " selected" : "") + ">课程</option></select>";
    if (!c.first && c.unlock === "course") html += productPickerHtml(c, lock);
    if (c.first) html += '<p class="hint">第一个章节默认无要求，不能改；删除第一个章节后，下一章会自动接替为第一章。</p>';
    html += '<p class="hint">配完章节后，在这一章里加多个循环。学、练、评放在循环里。选中后按回车删除。</p>';
  } else if (selected.kind === "part") {
    var part = byId(parts, selected.id);
    if (!part) return html + "</div>";
    var owner = byId(chapters, part.chapterId);
    html += '<p class="hint">属于章节「' + esc(owner ? owner.name : "") + '」</p>';
    html += '<label>循环名称</label><input id="f-part-name" value="' + esc(part.name) + '"' + lock + ">";
    html += '<p class="hint">这一循环里只放学、练、评。左侧添加会放进当前循环，循环里的加号默认加一个学节点。选中后按回车删除。</p>';
  } else {
    var n = byId(nodes, selected.id);
    if (!n) return html + "</div>";
    var partChoices = partsIn(n.chapterId);
    html += '<label>所在循环</label><select id="f-part"' + lock + '>' + partChoices.map(function (p) { return '<option value="' + p.id + '"' + (n.partId === p.id ? " selected" : "") + ">" + esc(p.name) + "</option>"; }).join("") + "</select>";
    html += '<label>类型</label><select id="f-type"' + lock + '><option>学</option><option' + (n.type === "练" ? " selected" : "") + '>练</option><option' + (n.type === "评" ? " selected" : "") + ">评</option></select>";
    if (n.type === "练") html += '<label>工具类型</label><select id="f-tool"' + lock + ">" + ["情绪词", "四方格", "ABC对练", "挖宝山"].map(function (t) { return '<option' + (n.tool === t ? " selected" : "") + ">" + t + "</option>"; }).join("") + "</select>";
    if (n.type === "练" && n.tool === "四方格") html += sifangPickerHtml(n, lock);
    if (n.type === "练" && n.tool === "ABC对练") html += abcPickerHtml(n, lock);
    if (n.type === "学") {
      html += '<label>学习类型</label><select id="f-learn"' + lock + ">" + ["直播间", "线上课程", "短视频"].map(function (t) { return '<option' + (n.learnKind === t ? " selected" : "") + ">" + t + "</option>"; }).join("") + "</select>" + learnPickerHtml(n, lock);
      var secOn = !!n.learnSecondsEnabled;
      html += '<label>完成指标</label><div style="display:flex;align-items:center;gap:8px;margin:4px 0 8px"><input type="checkbox" id="f-learn-sec-on"' + (secOn ? " checked" : "") + lock + ' style="width:16px;height:16px;margin:0"><span>开启「按观看秒数」达标</span></div>';
      html += '<input id="f-learn-sec" type="number" min="1" step="1" placeholder="需观看秒数（秒）" value="' + (n.learnSeconds ? esc(n.learnSeconds) : "") + '"' + (secOn ? "" : " disabled") + lock + '>';
      html += '<p class="hint">不开启：进入 / 开始播放即算学完，不卡时长（不设固定秒数）；开启：直播 / 短视频 / 线上课程按累计有效观看达到配置秒数才算学完（仅在页面处于前台且播放中计时）。</p>';
    }
    if (n.type === "评") html += pingPickerHtml(n, lock);
    html += '<label>节点说明</label><textarea id="f-desc"' + lock + ">" + esc(n.desc) + '</textarea><label>可否反复学习</label><select id="f-repeat"' + lock + '><option' + (n.repeat === "是" ? " selected" : "") + '>是</option><option' + (n.repeat === "否" ? " selected" : "") + ">否</option></select>";
    html += '<p class="hint">在画布上选中这个节点，按回车删除。</p>';
  }
  return html + "</div>";
}

function connect(kind, fromId, toId) {
  if (fromId === toId) return;
  if (kind === "node") {
    var a = byId(nodes, fromId), b = byId(nodes, toId);
    if (!a || !b) return;
    if (a.partId !== b.partId) {
      flash = "节点只能和同一循环里的节点相连";
      linkFrom = null;
      renderCanvas();
      return;
    }
    if (edges.some(function (e) { return e.to === toId && e.from !== fromId; })) {
      flash = "这个节点已经有上一节点了";
      linkFrom = null;
      renderCanvas();
      return;
    }
    edges = edges.filter(function (e) { return e.from !== fromId; });
    edges.push({ from: fromId, to: toId });
  } else if (kind === "part") {
    var pa = byId(parts, fromId), pb = byId(parts, toId);
    if (!pa || !pb) return;
    if (pa.chapterId !== pb.chapterId) {
      flash = "循环只能和同一章节里的循环相连";
      linkFrom = null;
      renderCanvas();
      return;
    }
    if (partEdges.some(function (e) { return e.to === toId && e.from !== fromId; })) {
      flash = "这个循环已经有上一循环了";
      linkFrom = null;
      renderCanvas();
      return;
    }
    partEdges = partEdges.filter(function (e) { return e.from !== fromId; });
    partEdges.push({ from: fromId, to: toId });
  } else {
    if (chapterEdges.some(function (e) { return e.to === toId && e.from !== fromId; })) {
      flash = "这个章节已经有上一章了";
      linkFrom = null;
      renderCanvas();
      return;
    }
    chapterEdges = chapterEdges.filter(function (e) { return e.from !== fromId; });
    chapterEdges.push({ from: fromId, to: toId });
  }
  linkFrom = null;
  flash = "";
  selectedEdge = null;
  renderCanvas();
}

function bindPanel() {
  document.querySelectorAll(".port").forEach(function (port) {
    port.onclick = function (e) {
      e.stopPropagation();
      if (port.dataset.dir === "out") {
        linkFrom = { kind: port.dataset.kind, id: port.dataset.id };
        selectedEdge = null;
        flash = "再点同一循环里、下一个节点左边的圆点";
        if (port.dataset.kind === "part") flash = "再点同一章里、下一循环上边的圆点";
        if (port.dataset.kind === "chapter") flash = "再点下一章左边的圆点";
        renderCanvas();
        return;
      }
      if (!linkFrom || linkFrom.kind !== port.dataset.kind) {
        flash = linkFrom ? "章节、循环和节点不能互相连" : "";
        linkFrom = null;
        if (flash) renderCanvas();
        return;
      }
      connect(port.dataset.kind, linkFrom.id, port.dataset.id);
    };
  });
  hook("publish", publish);
  hook("reset-view", function () { view.x = 0; view.y = 0; applyView(); });
  hook("toggle-drawer", function () { drawerOpen = !drawerOpen; renderCanvas(); });
  hook("open-history", openHistory);
  hook("restore", restoreVersion);
  hook("exit-history", exitHistory);
  hook("add-main", function (e) {
    e.stopPropagation();
    if (historyOpen) return;
    adderOpen = !adderOpen;
    renderCanvas();
    var box = document.getElementById("add-q");
    if (box) box.focus();
  });
  if (adderOpen) {
    paintAdder("");
    var pop = document.querySelector(".add-pop");
    var main = document.getElementById("add-main");
    if (pop && main) {
      var rect = main.getBoundingClientRect();
      pop.style.left = (rect.right + 12) + "px";
      pop.style.top = Math.max(12, rect.top - 24) + "px";
    }
    var query = document.getElementById("add-q");
    if (query) query.oninput = function () { paintAdder(query.value.trim()); };
  }
  hook("close-drawer", function () { drawerOpen = false; renderCanvas(); });
  hook("exit-history-x", exitHistory);
  document.querySelectorAll(".ver").forEach(function (btn) {
    btn.onclick = function () { showVersion(btn.dataset.ver); };
  });
  document.querySelectorAll("[data-product]").forEach(function (row) {
    row.onclick = function () {
      if (historyOpen || !selected || selected.kind !== "chapter") return;
      var chapter = byId(chapters, selected.id);
      if (!chapter) return;
      chapter.productId = row.dataset.product;
      renderCanvas();
    };
  });
  hook("clear-product", function () {
    if (historyOpen || !selected || selected.kind !== "chapter") return;
    var chapter = byId(chapters, selected.id);
    if (!chapter) return;
    chapter.productId = "";
    renderCanvas();
  });
  hook("ch-search", function () {
    chapterProductQuery.name = val("ch-name").trim();
    chapterProductQuery.code = val("ch-code").trim();
    renderCanvas();
  });
  hook("ch-reset", function () {
    chapterProductQuery = { name: "", code: "", productCategoryId: "" };
    chapterTreeOpen = false;
    renderCanvas();
  });
  hook("ch-tree-btn", function () {
    var name = document.getElementById("ch-name");
    if (name) {
      chapterProductQuery.name = name.value.trim();
      chapterProductQuery.code = document.getElementById("ch-code").value.trim();
    }
    chapterTreeOpen = !chapterTreeOpen;
    renderCanvas();
  });
  hook("ch-tree-clear", function () {
    chapterProductQuery.productCategoryId = "";
    chapterTreeOpen = false;
    renderCanvas();
  });
  document.querySelectorAll("[data-ch-toggle]").forEach(function (btn) {
    btn.onclick = function (ev) {
      ev.stopPropagation();
      chapterTreeExpanded[btn.dataset.chToggle] = !chapterTreeExpanded[btn.dataset.chToggle];
      renderCanvas();
    };
  });
  document.querySelectorAll("[data-ch-pick]").forEach(function (btn) {
    btn.onclick = function () {
      chapterProductQuery.productCategoryId = btn.dataset.chPick;
      chapterTreeOpen = false;
      renderCanvas();
    };
  });
  document.querySelectorAll("[data-pick]").forEach(function (row) {
    row.onclick = function () {
      if (historyOpen || !selected || selected.kind !== "node") return;
      var node = byId(nodes, selected.id);
      if (!node) return;
      node.targetId = row.dataset.pick;
      node.targetName = row.dataset.label;
      renderCanvas();
    };
  });
  document.querySelectorAll("[data-sifang]").forEach(function (box) {
    box.onchange = function (ev) {
      ev.stopPropagation();
      if (historyOpen || !selected || selected.kind !== "node") return;
      var node = byId(nodes, selected.id);
      if (!node) return;
      node.questionIds = node.questionIds || [];
      var qid = box.getAttribute("data-sifang");
      if (box.checked) {
        if (node.questionIds.indexOf(qid) < 0) node.questionIds.push(qid);
      } else {
        node.questionIds = node.questionIds.filter(function (item) { return item !== qid; });
      }
      renderCanvas();
    };
  });
  document.querySelectorAll("[data-ping-q]").forEach(function (box) {
    box.onchange = function (ev) {
      ev.stopPropagation();
      if (historyOpen || !selected || selected.kind !== "node") return;
      var node = byId(nodes, selected.id);
      if (!node) return;
      node.pingQuestionIds = node.pingQuestionIds || [];
      var qid = box.getAttribute("data-ping-q");
      if (box.checked) {
        if (node.pingQuestionIds.indexOf(qid) < 0) node.pingQuestionIds.push(qid);
      } else {
        node.pingQuestionIds = node.pingQuestionIds.filter(function (item) { return item !== qid; });
      }
      renderCanvas();
    };
  });
  var pingRewardInput = document.getElementById("f-ping-reward");
  if (pingRewardInput) {
    pingRewardInput.oninput = pingRewardInput.onchange = function () {
      if (historyOpen || !selected || selected.kind !== "node") return;
      var node = byId(nodes, selected.id);
      if (!node) return;
      node.pingReward = pingRewardInput.value === "" ? "" : Number(pingRewardInput.value);
    };
  }
  var pickQuery = document.getElementById("f-pick-q");
  if (pickQuery) pickQuery.oninput = function () {
    var word = pickQuery.value.trim();
    document.querySelectorAll("[data-pick]").forEach(function (row) {
      row.style.display = !word || row.dataset.search.indexOf(word) >= 0 ? "" : "none";
    });
  };
  bindField("f-name", function (v, c) {
    c.name = v;
    var cap = document.querySelector(".chapter.selected .cap span");
    if (cap) cap.textContent = v;
  });
  bindField("f-part-name", function (v, p) {
    p.name = v;
    var cap = document.querySelector(".part.selected .part-name");
    if (cap) cap.textContent = v;
  });
  bindField("f-part", function (v, n) {
    if (!v || v === n.partId) return;
    var incoming = edges.filter(function (e) { return e.to === n.id; });
    var outgoing = edges.filter(function (e) { return e.from === n.id; });
    edges = edges.filter(function (e) { return e.from !== n.id && e.to !== n.id; });
    if (incoming.length === 1 && outgoing.length === 1 && incoming[0].from !== outgoing[0].to) {
      edges.push({ from: incoming[0].from, to: outgoing[0].to });
    }
    var tail = tailId(v);
    n.partId = v;
    if (tail) edges.push({ from: tail, to: n.id });
    renderCanvas();
  });
  bindField("f-unlock", function (v, c) { c.unlock = v; renderCanvas(); });
  bindField("f-product", function (v, c) { c.productId = v; });
  bindField("f-type", function (v, n) {
    n.type = v;
    if (v === "练" && !n.tool) n.tool = "情绪词";
    if (v === "学" && !n.learnKind) n.learnKind = "直播间";
    if (v === "评") {
      if (!n.pingQuestionIds) n.pingQuestionIds = [];
      if (!(Number(n.pingReward) >= 1 && Number(n.pingReward) <= 999)) n.pingReward = 10;
    }
    if (v !== "学") { n.targetId = ""; n.targetName = ""; }
    renderCanvas();
  });
  bindField("f-tool", function (v, n) {
    n.tool = v;
    if (v === "四方格" && !n.questionIds) n.questionIds = [];
    if (v === "ABC对练") {
      var gs = (window.ABC_ADMIN && window.ABC_ADMIN.getGroups) ? window.ABC_ADMIN.getGroups() : [];
      var cs = (window.ABC_ADMIN && window.ABC_ADMIN.getCases) ? window.ABC_ADMIN.getCases() : [];
      if (!n.abcGroup && gs[0]) n.abcGroup = gs[0].id;
      if (!n.abcCaseId && cs[0]) n.abcCaseId = cs[0].id;
    }
    renderCanvas();
  });
  bindField("f-abc-group", function (v, n) { n.abcGroup = v; renderCanvas(); });
  bindField("f-abc-case", function (v, n) { n.abcCaseId = v; renderCanvas(); });
  bindField("f-learn", function (v, n) {
    if (n.learnKind !== v) { n.targetId = ""; n.targetName = ""; }
    n.learnKind = v;
    renderCanvas();
  });
  var secOnEl = document.getElementById("f-learn-sec-on");
  if (secOnEl) secOnEl.onchange = function () {
    if (historyOpen || !selected || selected.kind !== "node") return;
    var node = byId(nodes, selected.id);
    if (!node) return;
    node.learnSecondsEnabled = secOnEl.checked;
    renderCanvas();
  };
  var secEl = document.getElementById("f-learn-sec");
  if (secEl) secEl.oninput = secEl.onchange = function () {
    if (historyOpen || !selected || selected.kind !== "node") return;
    var node = byId(nodes, selected.id);
    if (!node) return;
    node.learnSeconds = secEl.value === "" ? "" : Math.max(1, parseInt(secEl.value, 10) || 1);
  };
  bindField("f-desc", function (v, n) {
    n.desc = v;
    var name = document.querySelector(".node.selected .name");
    if (name) name.textContent = v || "未命名节点";
  });
  bindField("f-repeat", function (v, n) { n.repeat = v; });
}

function hook(id, fn) { var el = document.getElementById(id); if (el) el.onclick = fn; }
function bindField(id, fn) {
  var el = document.getElementById(id);
  if (historyOpen || !el || !selected) return;
  var item = byId(selected.kind === "chapter" ? chapters : selected.kind === "part" ? parts : nodes, selected.id);
  if (!item) return;
  el.oninput = el.onchange = function () { fn(el.value, item); };
}
function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }

var CATEGORIES = [
  { id: "c1", parentId: "", name: "高EQ智慧父母", code: "GEQ", sort: 1, status: 1, createTime: "2024-03-12 10:20", fullName: "高EQ智慧父母", createUserName: "管理员" },
  { id: "c1a", parentId: "c1", name: "一阶", code: "GEQ-1", sort: 1, status: 1, createTime: "2024-03-12 10:30", fullName: "高EQ智慧父母/一阶", createUserName: "管理员" },
  { id: "c1b", parentId: "c1", name: "二阶", code: "GEQ-2", sort: 2, status: 1, createTime: "2024-03-12 10:40", fullName: "高EQ智慧父母/二阶", createUserName: "管理员" },
  { id: "c2", parentId: "", name: "分享会", code: "FXH", sort: 2, status: 1, createTime: "2024-04-02 09:10", fullName: "分享会", createUserName: "管理员" },
  { id: "c3", parentId: "", name: "亲密关系工作坊", code: "QMGX", sort: 3, status: 1, createTime: "2024-05-18 14:00", fullName: "亲密关系工作坊", createUserName: "管理员" },
  { id: "c4", parentId: "", name: "沙龙", code: "SL", sort: 4, status: 2, createTime: "2024-06-01 11:00", fullName: "沙龙", createUserName: "管理员" },
  { id: "c4a", parentId: "c4", name: "亲子沙龙", code: "SL-QZ", sort: 1, status: 1, createTime: "2024-06-01 11:20", fullName: "沙龙/亲子沙龙", createUserName: "管理员" }
];
var PRODUCTS = [
  { id: "p1", code: "CP-10021", name: "高EQ智慧父母一阶", productCategoryId: "c1a", manageDeptName: "课程运营部", signDeptName: "6Q教育", labelNames: ["新训", "线下"], courseDurationAmount: 2, courseDurationUnit: 2, costPrice: 1280, charges: 3980, repeatCharges: 1980, productScope: 1, productType: 1, signLimit: 2, arrangeSort: 10, createTime: "2024-08-01 09:00", status: 1 },
  { id: "p2", code: "CP-10022", name: "高EQ智慧父母二阶", productCategoryId: "c1b", manageDeptName: "课程运营部", signDeptName: "6Q教育", labelNames: ["新训", "进阶"], courseDurationAmount: 2, courseDurationUnit: 2, costPrice: 1580, charges: 4980, repeatCharges: 2280, productScope: 1, productType: 1, signLimit: 2, arrangeSort: 20, createTime: "2024-08-06 09:30", status: 1 },
  { id: "p3", code: "CP-10031", name: "高EQ父母家庭班", productCategoryId: "c1", manageDeptName: "课程运营部", signDeptName: "6Q教育", labelNames: ["家庭"], courseDurationAmount: 3, courseDurationUnit: 2, costPrice: 2100, charges: 6980, repeatCharges: 0, productScope: 2, productType: 1, signLimit: 1, arrangeSort: 30, createTime: "2024-09-02 11:00", status: 1 },
  { id: "p4", code: "CP-20011", name: "分享会", productCategoryId: "c2", manageDeptName: "会务部", signDeptName: "6Q教育", labelNames: ["分享会"], courseDurationAmount: 1, courseDurationUnit: 2, costPrice: 200, charges: 199, repeatCharges: 0, productScope: 1, productType: 2, signLimit: 1, arrangeSort: 5, createTime: "2024-04-18 15:20", status: 1 },
  { id: "p5", code: "CP-30011", name: "亲密关系工作坊", productCategoryId: "c3", manageDeptName: "课程运营部", signDeptName: "6Q教育", labelNames: ["工作坊", "夫妻"], courseDurationAmount: 2, courseDurationUnit: 2, costPrice: 1680, charges: 4580, repeatCharges: 2180, productScope: 2, productType: 1, signLimit: 2, arrangeSort: 15, createTime: "2024-05-20 10:00", status: 1 },
  { id: "p6", code: "CP-40011", name: "亲子沙龙", productCategoryId: "c4a", manageDeptName: "会务部", signDeptName: "6Q教育", labelNames: ["沙龙"], courseDurationAmount: 3, courseDurationUnit: 1, costPrice: 80, charges: 99, repeatCharges: 0, productScope: 2, productType: 2, signLimit: 1, arrangeSort: 8, createTime: "2024-06-12 16:40", status: 2 }
];
var categoryQuery = { name: "", code: "", status: "" };
var categoryExpanded = { c1: true, c4: true };
var categorySelected = {};
var categoryDrawer = null;
var productQuery = { code: "", name: "", productCategoryId: "", signLimit: "", productScope: "", status: "", start: "", end: "" };
var productTreeOpen = false;
var productTreeExpanded = { c1: true, c4: true };
var productSelected = {};
var productDetail = null;

function categoryById(id) { return CATEGORIES.filter(function (c) { return c.id === id; })[0]; }
function categoryChildren(id) { return CATEGORIES.filter(function (c) { return (c.parentId || "") === (id || ""); }); }
function categoryDescendants(id) {
  var ids = [id];
  categoryChildren(id).forEach(function (c) { ids = ids.concat(categoryDescendants(c.id)); });
  return ids;
}
function money(n) { return "¥" + Number(n || 0).toFixed(2); }
function crumb() { return "线下课程管理 / 产品管理 / " + pageLabel(); }

function renderCategoryPage() {
  var rows = visibleCategories();
  var html = '<div class="pad"><div class="crumb">' + esc(crumb()) + '</div><div class="card">';
  html += '<div class="filters">';
  html += field("分类名称", '<input id="cf-name" placeholder="请输入分类名称" value="' + esc(categoryQuery.name) + '">');
  html += field("分类编码", '<input id="cf-code" placeholder="请输入分类编码" value="' + esc(categoryQuery.code) + '">');
  html += field("状态", '<select id="cf-status"><option value="">全部</option><option value="1"' + (categoryQuery.status === "1" ? " selected" : "") + '>启用</option><option value="2"' + (categoryQuery.status === "2" ? " selected" : "") + '>禁用</option></select>');
  html += '<div class="filter-actions"><button class="btn primary" id="cf-search" type="button">查询</button><button class="btn" id="cf-reset" type="button">重置</button></div></div>';
  html += '<div class="toolbar"><button class="btn primary" id="cf-add" type="button">新增分类</button><button class="btn" id="cf-on" type="button">批量启用</button><button class="btn" id="cf-off" type="button">批量禁用</button><button class="btn" id="cf-import" type="button">导入</button></div>';
  html += '<table class="grid"><thead><tr><th style="width:42px"></th><th>分类名称</th><th>分类编码</th><th>排序值</th><th>创建时间</th><th>状态</th><th>操作</th></tr></thead><tbody>';
  if (!rows.length) html += '<tr><td colspan="7" class="hint">没有符合条件的分类</td></tr>';
  rows.forEach(function (c) {
    var kids = categoryChildren(c.id).length;
    var arrow = !c.parentId && kids ? (categoryExpanded[c.id] ? "▾" : "▸") : "";
    html += '<tr><td><input type="checkbox" data-cid="' + c.id + '"' + (categorySelected[c.id] ? " checked" : "") + '></td>';
    html += '<td style="text-align:left;padding-left:' + (c.parentId ? 36 : 12) + 'px">' + (arrow ? '<button class="link" data-expand="' + c.id + '" type="button">' + arrow + '</button> ' : "") + esc(c.name) + '</td>';
    html += '<td>' + esc(c.code) + '</td><td>' + esc(c.sort) + '</td><td>' + esc(c.createTime) + '</td>';
    html += '<td class="' + (c.status === 1 ? "ok" : "warn") + '">' + (c.status === 1 ? "启用" : "禁用") + '</td>';
    html += '<td class="ops">';
    if (!c.parentId) html += '<button class="link" data-act="child" data-id="' + c.id + '" type="button">新增子分类</button>';
    html += '<button class="link" data-act="view" data-id="' + c.id + '" type="button">查看</button>';
    html += '<button class="link" data-act="edit" data-id="' + c.id + '" type="button">编辑</button>';
    html += '<button class="link danger" data-act="del" data-id="' + c.id + '" type="button">删除</button>';
    html += '</td></tr>';
  });
  html += '</tbody></table></div>' + categoryDrawerHtml() + '</div>';
  document.getElementById("content").innerHTML = html;
  hook("cf-search", function () {
    categoryQuery = { name: val("cf-name"), code: val("cf-code"), status: val("cf-status") };
    renderCategoryPage();
  });
  hook("cf-reset", function () { categoryQuery = { name: "", code: "", status: "" }; renderCategoryPage(); });
  hook("cf-add", function () { categoryDrawer = { mode: "edit", id: "", parentId: "", title: "新增分类" }; renderCategoryPage(); });
  hook("cf-on", function () { setCategoryStatus(2); });
  hook("cf-off", function () { setCategoryStatus(1); });
  hook("cf-import", function () { alert("导入沿用现有模板。这里先不接文件。"); });
  document.querySelectorAll("[data-cid]").forEach(function (box) {
    box.onclick = function () { categorySelected[box.dataset.cid] = box.checked; };
  });
  document.querySelectorAll("[data-expand]").forEach(function (b) {
    b.onclick = function () { categoryExpanded[b.dataset.expand] = !categoryExpanded[b.dataset.expand]; renderCategoryPage(); };
  });
  document.querySelectorAll("[data-act]").forEach(function (b) {
    b.onclick = function () { onCategoryAct(b.dataset.act, b.dataset.id); };
  });
  bindCategoryDrawer();
}
function visibleCategories() {
  var list = [];
  function walk(parentId) {
    categoryChildren(parentId).slice().sort(function (a, b) { return a.sort - b.sort; }).forEach(function (c) {
      var nameOk = !categoryQuery.name || c.name.indexOf(categoryQuery.name) >= 0;
      var codeOk = !categoryQuery.code || c.code.indexOf(categoryQuery.code) >= 0;
      var statusOk = !categoryQuery.status || String(c.status) === categoryQuery.status;
      if (nameOk && codeOk && statusOk) list.push(c);
      if (!parentId && categoryExpanded[c.id]) walk(c.id);
    });
  }
  walk("");
  return list;
}
function onCategoryAct(act, id) {
  var row = categoryById(id);
  if (act === "child") { categoryDrawer = { mode: "edit", id: "", parentId: id, title: "新增子分类" }; renderCategoryPage(); }
  if (act === "view") { categoryDrawer = { mode: "view", id: id, title: "查看分类" }; renderCategoryPage(); }
  if (act === "edit") { categoryDrawer = { mode: "edit", id: id, parentId: row.parentId, title: "编辑分类" }; renderCategoryPage(); }
  if (act === "del") {
    if (categoryChildren(id).length) { alert("还有子分类，不能删除。"); return; }
    if (!confirm("删除分类「" + row.name + "」？")) return;
    CATEGORIES = CATEGORIES.filter(function (c) { return c.id !== id; });
    renderCategoryPage();
  }
}
function setCategoryStatus(from) {
  var ids = Object.keys(categorySelected).filter(function (id) { return categorySelected[id]; });
  if (!ids.length) { alert("请先勾选分类。"); return; }
  CATEGORIES.forEach(function (c) { if (ids.indexOf(c.id) >= 0 && c.status === from) c.status = from === 1 ? 2 : 1; });
  renderCategoryPage();
}
function categoryDrawerHtml() {
  if (!categoryDrawer) return "";
  var d = categoryDrawer;
  var row = categoryById(d.id) || {};
  var parent = categoryById(d.parentId);
  var body = "";
  if (d.mode === "view") {
    body = '<div class="desc"><div><span>分类路径</span>' + esc(row.fullName || row.name) + '</div><div><span>分类名称</span>' + esc(row.name) + '</div><div><span>分类编码</span>' + esc(row.code) + '</div><div><span>创建人</span>' + esc(row.createUserName) + '</div><div><span>创建时间</span>' + esc(row.createTime) + '</div></div>';
  } else {
    body = (parent ? '<label>分类路径</label><p>' + esc(parent.fullName) + '</p>' : '') +
      '<label>分类名称</label><input id="ce-name" value="' + esc(row.name || "") + '" placeholder="请输入分类名称">' +
      '<label>分类编码</label><input id="ce-code" value="' + esc(row.code || "") + '" placeholder="请输入分类编码">' +
      '<label>排序值</label><input id="ce-sort" value="' + esc(row.sort == null ? "" : row.sort) + '" placeholder="请输入排序值">';
  }
  var foot = d.mode === "view" ? "" : '<div class="drawer-foot"><button class="btn" id="ce-cancel" type="button">取消</button><button class="btn primary" id="ce-ok" type="button">确定</button></div>';
  return '<div class="mask" id="ce-mask"></div><aside class="drawer"><div class="ph"><div class="ph-title"><span>' + esc(d.title) + '</span></div><button class="btn iconbtn" id="ce-x" type="button">×</button></div><div class="pb">' + body + '</div>' + foot + '</aside>';
}
function bindCategoryDrawer() {
  function close() { categoryDrawer = null; renderCategoryPage(); }
  hook("ce-mask", close); hook("ce-x", close); hook("ce-cancel", close);
  hook("ce-ok", function () {
    var name = val("ce-name").trim();
    var code = val("ce-code").trim();
    var sort = val("ce-sort");
    if (!name || !code) { alert("分类名称和分类编码都要填。"); return; }
    var d = categoryDrawer;
    if (d.id) {
      var row = categoryById(d.id);
      row.name = name; row.code = code; row.sort = sort === "" ? row.sort : Number(sort);
      row.fullName = (row.parentId ? categoryById(row.parentId).name + "/" : "") + name;
    } else {
      var parent = categoryById(d.parentId);
      var id = "c" + Date.now();
      CATEGORIES.push({ id: id, parentId: d.parentId || "", name: name, code: code, sort: sort === "" ? 1 : Number(sort), status: 1, createTime: nowText(), fullName: (parent ? parent.name + "/" : "") + name, createUserName: "管理员" });
      if (d.parentId) categoryExpanded[d.parentId] = true;
    }
    categoryDrawer = null;
    renderCategoryPage();
  });
}
function nowText() {
  var d = new Date();
  function z(n) { return n < 10 ? "0" + n : "" + n; }
  return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + " " + z(d.getHours()) + ":" + z(d.getMinutes());
}
function field(label, control) { return '<div class="filter"><span>' + label + '</span>' + control + '</div>'; }
function val(id) { var el = document.getElementById(id); return el ? el.value : ""; }

function renderCourseProductPage() {
  var rows = filteredProducts();
  var picked = categoryById(productQuery.productCategoryId);
  var html = '<div class="pad"><div class="crumb">' + esc(crumb()) + '</div><div class="card">';
  html += '<div class="filters">';
  html += field("产品编码", '<input id="pf-code" placeholder="请输入产品编码" value="' + esc(productQuery.code) + '">');
  html += field("产品名称", '<input id="pf-name" placeholder="请输入产品名称" value="' + esc(productQuery.name) + '">');
  html += field("产品分类", treeSelectHtml(picked));
  html += field("是否支持复训", selectHtml("pf-repeat", productQuery.signLimit, [["", "请选择是否支持复训"], ["2", "是"], ["1", "否"]]));
  html += field("课程类型", selectHtml("pf-scope", productQuery.productScope, [["", "请选择课程类型"], ["1", "个人"], ["2", "家庭"]]));
  html += field("产品状态", selectHtml("pf-status", productQuery.status, [["", "请选择产品状态"], ["1", "启用"], ["2", "禁用"]]));
  html += field("创建时间", '<input id="pf-start" type="date" value="' + esc(productQuery.start) + '"> <input id="pf-end" type="date" value="' + esc(productQuery.end) + '">');
  html += '<div class="filter-actions"><button class="btn primary" id="pf-search" type="button">查询</button><button class="btn" id="pf-reset" type="button">重置</button></div></div>';
  if (picked) html += '<p class="hint pick-hint">当前产品分类：' + esc(picked.fullName) + scopeHint(picked.id) + '</p>';
  html += '<div class="toolbar"><button class="btn primary" id="pf-add" type="button">新增产品信息</button><button class="btn" id="pf-on" type="button">批量启用</button><button class="btn" id="pf-off" type="button">批量禁用</button><button class="btn" id="pf-export" type="button">导出</button></div>';
  html += '<div class="table-wrap"><table class="grid"><thead><tr><th></th><th>产品编码</th><th>产品名称</th><th>产品分类</th><th>管理部门</th><th>签约主体</th><th>产品标签</th><th>课程时长</th><th>成本价格</th><th>市场价格<br>（新训费）</th><th>复训费</th><th>课程类型</th><th>业务类型</th><th>是否支持复训</th><th>课表排序值</th><th>创建时间</th><th>产品状态</th><th>操作</th></tr></thead><tbody>';
  if (!rows.length) html += '<tr><td colspan="18" class="hint">没有符合筛选的课程产品</td></tr>';
  rows.forEach(function (p) {
    var cat = categoryById(p.productCategoryId);
    html += '<tr><td><input type="checkbox" data-pid="' + p.id + '"' + (productSelected[p.id] ? " checked" : "") + '></td>';
    html += '<td>' + esc(p.code) + '</td><td><button class="link" data-detail="' + p.id + '" type="button">' + esc(p.name) + '</button></td>';
    html += '<td>' + esc(cat ? cat.fullName : "") + '</td><td>' + esc(p.manageDeptName) + '</td><td>' + esc(p.signDeptName) + '</td>';
    html += '<td>' + (p.labelNames.length ? p.labelNames.slice(0, 3).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join("") + (p.labelNames.length > 3 ? "..." : "") : "-") + '</td>';
    html += '<td>' + p.courseDurationAmount + (p.courseDurationUnit === 1 ? "时" : "天") + '</td>';
    html += '<td>' + money(p.costPrice) + '</td><td>' + money(p.charges) + '</td><td>' + (p.signLimit === 1 ? "-" : money(p.repeatCharges)) + '</td>';
    html += '<td>' + (p.productScope === 1 ? "个人" : "家庭") + '</td><td>' + ["", "课程", "沙龙", "亲子营"][p.productType] + '</td>';
    html += '<td>' + (p.signLimit === 1 ? "否" : "是") + '</td>';
    html += '<td><input class="sort" data-sort="' + p.id + '" value="' + p.arrangeSort + '"></td>';
    html += '<td>' + esc(p.createTime) + '</td><td class="' + (p.status === 1 ? "ok" : "warn") + '">' + (p.status === 1 ? "启用" : "禁用") + '</td>';
    html += '<td class="ops"><button class="link" data-copy="' + p.id + '" type="button">复制</button><button class="link danger" data-pdel="' + p.id + '" type="button">删除</button></td></tr>';
  });
  html += '</tbody></table></div></div>' + productDetailHtml() + '</div>';
  document.getElementById("content").innerHTML = html;
  hook("pf-search", applyProductQuery);
  hook("pf-reset", function () {
    productQuery = { code: "", name: "", productCategoryId: "", signLimit: "", productScope: "", status: "", start: "", end: "" };
    productTreeOpen = false;
    renderCourseProductPage();
  });
  hook("cat-tree-btn", function () { productTreeOpen = !productTreeOpen; renderCourseProductPage(); });
  hook("cat-tree-clear", function () { productQuery.productCategoryId = ""; productTreeOpen = false; renderCourseProductPage(); });
  hook("pf-add", function () { alert("新增产品信息会进入现有的添加页。这里先复刻列表和筛选。"); });
  hook("pf-on", function () { setProductStatus(2); });
  hook("pf-off", function () { setProductStatus(1); });
  hook("pf-export", function () { alert("导出按当前筛选。这里先不生成文件。"); });
  document.querySelectorAll("[data-pid]").forEach(function (box) { box.onclick = function () { productSelected[box.dataset.pid] = box.checked; }; });
  document.querySelectorAll("[data-toggle]").forEach(function (b) {
    b.onclick = function (ev) { ev.stopPropagation(); productTreeExpanded[b.dataset.toggle] = !productTreeExpanded[b.dataset.toggle]; renderCourseProductPage(); };
  });
  document.querySelectorAll("[data-pick]").forEach(function (b) {
    b.onclick = function () { productQuery.productCategoryId = b.dataset.pick; productTreeOpen = false; renderCourseProductPage(); };
  });
  document.querySelectorAll("[data-detail]").forEach(function (b) { b.onclick = function () { productDetail = b.dataset.detail; renderCourseProductPage(); }; });
  document.querySelectorAll("[data-copy]").forEach(function (b) { b.onclick = function () { copyProduct(b.dataset.copy); }; });
  document.querySelectorAll("[data-pdel]").forEach(function (b) { b.onclick = function () { deleteProduct(b.dataset.pdel); }; });
  document.querySelectorAll("[data-sort]").forEach(function (input) {
    input.onkeydown = function (ev) { if (ev.key === "Enter") { var row = PRODUCTS.filter(function (p) { return p.id === input.dataset.sort; })[0]; row.arrangeSort = Number(input.value) || 0; renderCourseProductPage(); } };
  });
  hook("pd-x", function () { productDetail = null; renderCourseProductPage(); });
  hook("pd-mask", function () { productDetail = null; renderCourseProductPage(); });
}
function treeSelectHtml(picked) {
  var label = picked ? picked.fullName : "请选择产品分类";
  var pop = productTreeOpen ? '<div class="tree-pop">' + categoryTreeHtml("", 0) + '</div>' : "";
  var clear = picked ? '<button class="link" id="cat-tree-clear" type="button">清除</button>' : "";
  return '<div class="tree-select"><button class="tree-input" id="cat-tree-btn" type="button">' + esc(label) + '</button>' + clear + pop + '</div>';
}
function categoryTreeHtml(parentId, depth) {
  return categoryChildren(parentId).map(function (c) {
    var kids = categoryChildren(c.id);
    var open = !!productTreeExpanded[c.id];
    var arrow = kids.length ? '<button class="link" data-toggle="' + c.id + '" type="button">' + (open ? "▾" : "▸") + '</button>' : '<span class="dot">·</span>';
    var row = '<div class="trow" style="padding-left:' + (8 + depth * 16) + 'px">' + arrow + '<button class="link" data-pick="' + c.id + '" type="button">' + esc(c.name) + (c.status === 2 ? ' <em class="warn">禁用</em>' : "") + '</button></div>';
    return row + (kids.length && open ? categoryTreeHtml(c.id, depth + 1) : "");
  }).join("");
}
function scopeHint(id) {
  var kids = categoryChildren(id);
  if (!kids.length) return "。只看这一级。";
  return "。包含下级：" + kids.map(function (c) { return c.name; }).join("、") + "。";
}
function selectHtml(id, value, options) {
  return '<select id="' + id + '">' + options.map(function (pair) {
    return '<option value="' + pair[0] + '"' + (String(value) === pair[0] ? " selected" : "") + '>' + pair[1] + '</option>';
  }).join("") + '</select>';
}
function applyProductQuery() {
  productQuery.code = val("pf-code").trim();
  productQuery.name = val("pf-name").trim();
  productQuery.signLimit = val("pf-repeat");
  productQuery.productScope = val("pf-scope");
  productQuery.status = val("pf-status");
  productQuery.start = val("pf-start");
  productQuery.end = val("pf-end");
  productTreeOpen = false;
  renderCourseProductPage();
}
function filteredProducts() {
  var ids = productQuery.productCategoryId ? categoryDescendants(productQuery.productCategoryId) : null;
  return PRODUCTS.filter(function (p) {
    if (productQuery.code && p.code.indexOf(productQuery.code) < 0) return false;
    if (productQuery.name && p.name.indexOf(productQuery.name) < 0) return false;
    if (ids && ids.indexOf(p.productCategoryId) < 0) return false;
    if (productQuery.signLimit && String(p.signLimit) !== productQuery.signLimit) return false;
    if (productQuery.productScope && String(p.productScope) !== productQuery.productScope) return false;
    if (productQuery.status && String(p.status) !== productQuery.status) return false;
    var day = p.createTime.slice(0, 10);
    if (productQuery.start && day < productQuery.start) return false;
    if (productQuery.end && day > productQuery.end) return false;
    return true;
  });
}
function setProductStatus(from) {
  var ids = Object.keys(productSelected).filter(function (id) { return productSelected[id]; });
  if (!ids.length) { alert("请先勾选产品。"); return; }
  PRODUCTS.forEach(function (p) { if (ids.indexOf(p.id) >= 0 && p.status === from) p.status = from === 1 ? 2 : 1; });
  renderCourseProductPage();
}
function copyProduct(id) {
  var row = PRODUCTS.filter(function (p) { return p.id === id; })[0];
  var copy = JSON.parse(JSON.stringify(row));
  copy.id = "p" + Date.now();
  copy.code = row.code + "-C";
  copy.name = row.name + "（复制）";
  PRODUCTS.unshift(copy);
  renderCourseProductPage();
}
function deleteProduct(id) {
  var row = PRODUCTS.filter(function (p) { return p.id === id; })[0];
  if (!confirm("删除课程产品「" + row.name + "」？")) return;
  PRODUCTS = PRODUCTS.filter(function (p) { return p.id !== id; });
  renderCourseProductPage();
}
function productDetailHtml() {
  if (!productDetail) return "";
  var p = PRODUCTS.filter(function (row) { return row.id === productDetail; })[0];
  if (!p) return "";
  var cat = categoryById(p.productCategoryId);
  return '<div class="mask" id="pd-mask"></div><aside class="drawer"><div class="ph"><div class="ph-title"><span>' + esc(p.name) + '</span></div><button class="btn iconbtn" id="pd-x" type="button">×</button></div><div class="pb desc"><div><span>产品编码</span>' + esc(p.code) + '</div><div><span>产品分类</span>' + esc(cat ? cat.fullName : "") + '</div><div><span>管理部门</span>' + esc(p.manageDeptName) + '</div><div><span>签约主体</span>' + esc(p.signDeptName) + '</div><div><span>课程类型</span>' + (p.productScope === 1 ? "个人" : "家庭") + '</div><div><span>业务类型</span>' + ["", "课程", "沙龙", "亲子营"][p.productType] + '</div><div><span>市场价格</span>' + money(p.charges) + '</div></div></aside>';
}

(function applyQueryRoute() {
  var q = new URLSearchParams(location.search);
  var leaf = q.get("leaf") || q.get("page");
  if (!leaf) return;
  var map = {
    "content": "content", "abc-bank": "abc-bank", "ping-bank": "ping-bank", "learning-record": "learning-record",
    "ai-tools": "ai-tools", "ai-points": "ai-points", "ai-pack": "ai-pack",
    "ai-return": "ai-return", "ai-orders": "ai-orders", "ai-emotion-source": "ai-emotion-source",
    "ai-overview": "ai-tools",
    "agent-tools": "agent-tools"
  };
  if (map[leaf]) {
    systemName = "6Q AI";
    page = map[leaf];
  }
})();

if (window.CONTENT_CATALOG && window.CONTENT_CATALOG.refresh) window.CONTENT_CATALOG.refresh();
render();
