-- 四方格题库。业务按这三张表整理题目、图片和节点选题。
-- 选项不是自由文本。每一题固定对应四个区，只标哪一个区是答案。

-- 四区字典。内容固定，业务不在这里新增第五区。
create table sifang_zone (
  code varchar(16) primary key,          -- harmony / child / parent / conflict
  name varchar(32) not null,             -- 亲子和谐区、子女困惑区、父母困惑区、亲子冲突区
  kicker varchar(16) not null,           -- 第一种 … 第四种，讲解页用
  position varchar(8) not null,          -- 右上、左上、右下、左下
  color char(7) not null,                -- #9abe50 #65b8dd #fad560 #da6569，不可改
  axis_parent varchar(16) not null,      -- 父母接纳 或 父母不接纳
  axis_child varchar(16) not null,       -- 子女接纳 或 子女不接纳
  feeling varchar(64) not null,          -- 谁开心、谁不爽
  cell_hint varchar(32) not null,        -- 格子里的一行方法
  intro varchar(255) not null            -- 进入练习前，这一区的讲解句
);

-- 题目。一行一道题。图片是场景图，图上不要写字。
create table sifang_question (
  id varchar(32) primary key,            -- 稳定编号，如 SF-Q001，定了不要改
  code varchar(32) not null unique,      -- 给业务看的题号，默认同 id
  stem varchar(255) not null,            -- 学员看到的一句话，写清谁开心、谁不爽
  image varchar(255) not null,           -- 场景图地址。演示文件在 assets/sifang/
  answer_zone varchar(16) not null,      -- 正确答案，必须是 sifang_zone.code
  feedback_right varchar(255) not null,  -- 答对时，题目下绿色色条里的一句
  feedback_wrong varchar(255) not null,  -- 答错时，题目下红色色条里的一句，要指出该去哪一区
  status varchar(8) not null,            -- 启用 / 停用。停用的不能被练节点选中
  sort int not null,                     -- 题库默认顺序
  constraint fk_sifang_answer foreign key (answer_zone) references sifang_zone (code)
);

-- 选项视图，不另存一份可增删的选项文案。
-- 每题展开成 4 行，方便业务核对：题干、图、四个区、哪一个打勾、反馈句。
create view sifang_question_option as
select
  q.id as question_id,
  q.code as question_code,
  q.stem,
  q.image,
  z.code as option_zone,
  z.name as option_name,
  z.position,
  z.color,
  case when q.answer_zone = z.code then 1 else 0 end as is_correct,
  case when q.answer_zone = z.code then q.feedback_right else q.feedback_wrong end as feedback
from sifang_question q
cross join sifang_zone z;

-- 练节点选题。一个四方格节点选多题，sort 就是学员做到第几题。
create table tutor_node_sifang (
  node_id varchar(32) not null,
  question_id varchar(32) not null,
  sort int not null,
  primary key (node_id, question_id),
  constraint fk_node_sifang_q foreign key (question_id) references sifang_question (id)
);

-- 整场规则，不随题目变。
-- lives = 3：整场最多错 3 次。
-- 进度条分母 = 该节点在 tutor_node_sifang 里启用中的题目数。
-- 讲解四页读 sifang_zone，不从节点选题里来。
