# binbo 的个人网站

这是一个基于 Jekyll 构建、通过 GitHub Pages 发布的中文个人网站，用来整理我的个人简介、论文成果、项目经历、兴趣内容与简历。前端参考 YHMX 的 Field Terminal 视觉与交互，采用地形总览、分层导航和适合长文的阅读页面。

## 网站内容

- **关于我**：个人经历、网名与头像背后的故事，以及写给自己的话
- **论文**：论文成果与相关研究内容
- **项目**：三得利乌龙茶、中华薪火、爱慕“一缕金”等项目案例
- **简历**：教育经历、实习经历与技能信息
- **兴趣**：AI 实验、游戏体验与古风音乐，分别设有独立的详情页面
- **关于更新**：网站的更新记录

项目详情页与兴趣详情页均使用图文结合的方式呈现，图片、文字和外部链接等素材统一由网站页面引用。

## 内容层级与导航

五个主模块彼此并列；首页是进入这些模块的总览，“关于更新”和“设计与鸣谢”位于辅助导航。

```text
首页总览 /
├── 关于我 /about/
│   └── 自我介绍、网名、头像、写给自己的话
├── 论文 /publications/
│   ├── 研究回忆与论文总览
│   └── When Dialogue Backfires（论文全文信息与研究解读）
├── 项目 /projects/
│   ├── 爱慕「一缕金」
│   │   └── 祝祷相关洞察 /reading/aimer-prayer-research/
│   ├── 中华薪火
│   └── 三得利乌龙茶
├── 简历 /cv/
│   └── 实习经历、论文、在校经历、获得荣誉
└── 兴趣 /interests/
    ├── AI /interests/ai/
    ├── 游戏 /interests/games/
    └── 古风音乐 /interests/music/
```

顶部导航和侧边栏负责主模块切换；子栏目导航负责同级内容切换；面包屑与返回入口标识上下级关系。桌面详情页提供自动生成的阅读索引与阅读进度。全站导览用转盘和完整目录展示内容结构，首页可以切换三幅地形图，项目原图支持点击放大。动效遵循系统的减少动态效果偏好，也可以在页眉手动关闭。

个人信息固定呈现在首页与“关于我”页，也可从页眉打开个人档案。档案证件支持拖动、物理回弹与翻面；转盘支持拖动、滚轮和方向键选择，再从中央进入栏目。栏目切换采用机械色带或三联印版转场，项目总览采用可切换的档案展示台，原图阅读器支持前后翻图。首页“自由取景”可拖动调整地形画面；关闭动效后，基本导航与阅读保持可用。

## 项目结构

界面配色取样自此次提供的终末地参考图，并统一映射到 CSS 变量。白色 `#FFFFFF` 用于主底，黑色 `#000000` / `#191919` 用于正文与结构，深灰 `#383838` 用于操作标签，浅灰 `#F2F2F2` 用于分区，`#E6E6E6` 用于选中区，`#D9D9D9` 用于边线，亮黄 `#FFFA00` 用于关键强调。品牌标识和内容原图保留自身颜色。“关于我”标题行使用本地保存的原头像 `images/binbo-avatar.png`。

- `_pages/`：首页、关于我、论文、项目、简历、兴趣及相关页面
- `_publications/`：论文条目
- `_portfolio/`：项目案例条目
- `_sass/layout/_terminal.scss`：新版前端的排版、响应式布局与动效样式
- `_sass/layout/_cv.scss`、`_portfolio.scss`、`_interests.scss`：各内容模块的基础样式
- `_data/terminal.yml`：五个主模块及子模块的导航结构
- `_layouts/terminal.html`：全站外壳、面包屑、正文与阅读索引
- `_layouts/single.html`、`archive.html`：将现有内容接入新版外壳
- `_includes/terminal-*.html`：栏目上下文、图标与全站导览
- `assets/css/terminal.scss`：新版样式入口
- `assets/terminal/`：前端脚本、本地字体、地形素材与第三方许可
- `images/`：网站使用的图片、插图与图标
- `files/`：公开文件与可在线查看的资料
- `_config.yml`：网站基本设置、作者信息和社交链接

用于整理内容的本地原始素材目录（如 `实习产出/`、`兴趣.docx` 和 `兴趣图集/`）已加入 `.gitignore`，不会随仓库提交；网站公开版本仅保留经过整理并实际引用的页面内容和素材。

`local/` 存放本地参考与验证文件，同时被 Git 和 Jekyll 排除。原始实习素材、兴趣文档与图集也被 Jekyll 排除；公开的祝祷材料继续从 `assets/pdf/` 提供阅读。

## 本地预览

在项目目录中运行：

```bash
bundle install
bundle exec jekyll serve --livereload
```

然后打开 <http://localhost:4000>。

前端脚本为原生 JavaScript，字体与视觉素材均在本地，无需安装 npm 依赖，也不依赖外部 CDN。修改 `_config.yml` 后需要重启预览服务。

## 从本地推送到 GitHub

在 Windows CMD 中进入项目目录，依次执行以下命令：

```cmd
cd /d "D:\AgentWorkspace\Codex Workspace\binbo的个人网站"
git status -sb
git add -A
git diff --cached --check
git commit -m "更新网站内容"
git push origin master
git status -sb
```

如果推送时提示远程分支有更新，先执行 `git pull --rebase origin master`，再重新执行 `git push origin master`。

## 内容维护

- 添加论文：在 `_publications/` 中新增 Markdown 文件
- 添加项目：在 `_portfolio/` 中新增 Markdown 文件
- 修改个人信息：编辑 `_config.yml` 中的 `author` 部分
- 添加或调整栏目：编辑 `_pages/` 和 `_data/terminal.yml`
- 修改首页总览：编辑 `_pages/home.html`；完整个人介绍位于 `_pages/about.md`
- 调整前端排版与动效：编辑 `_sass/layout/_terminal.scss`、`_terminal-interactions.scss`、`_terminal-graphic.scss` 和 `assets/terminal/` 中的原生 JavaScript；其中 `_terminal-graphic.scss` 定义取样配色下的粗线条排版、头像标题行和操作标签
- 修改个人卡片：个人信息来自 `_config.yml` 的 `author`，展示模板位于 `_includes/terminal-identity.html` 和 `terminal-profile.html`
- 添加图片：将公开图片放入 `images/`，并在页面中引用
- 添加公开文件：将文件放入 `files/`，并通过页面链接提供查看入口

## 声明与许可证

本网站基于 [Academic Pages](https://github.com/academicpages/academicpages.github.io) 模板构建，并保留原项目的声明与 MIT 许可证。许可证全文见仓库中的 [LICENSE](LICENSE) 文件。

新版前端参考 [YHMX · Field Terminal](https://github.com/Yhmx6/YHMX)（YHMX，2026）。其弹簧动效代码按 MIT 使用；首页地形视觉按 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) 使用，已调整裁切、尺寸和叠层。本网站为非商业个人网站。字体采用 SIL OFL 1.1，完整许可和原项目说明保留在 `assets/terminal/licenses/`。详细来源与修改说明见站内 `/credits/` 页面。
