# 简历优化助手

> AI 驱动的智能简历优化工具，支持多格式输入，生成专业简历并导出 PDF + HTML。

## ✨ 核心功能

- 🎯 **ATS 评分分析** — 评估简历在招聘系统中的匹配度
- 🤖 **AI 岗位包装** — 智能改写非正式岗位为行业标准表述（如：奶茶店打工 → 连锁门店运营专员）
- 📊 **数据化佐证** — 自动添加量化数据，STAR 法则改写
- 📝 **六大板块独立优化** — 自我评价、校园经历、实习经历、项目经历、技能证书
- 📄 **双格式导出** — 同时生成 PDF + 可编辑 HTML 网页版本
- 📸 **多格式输入** — 支持 PDF、Word、图片（Claude Vision OCR）、文本粘贴

## 🚀 快速开始

```bash
# 克隆项目
git clone https://github.com/YOUR_USERNAME/resume-optimizer.git
cd resume-optimizer

# 安装依赖
npm install

# 配置环境变量
# 编辑 .env.local，填入你的 ANTHROPIC_API_KEY
# ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxx

# 初始化数据库
npx tsx src/db/migrate.ts

# 启动开发服务器
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

## 🛠 技术栈

- **框架**: Next.js 16 (App Router) + TypeScript
- **样式**: Tailwind CSS 4 + shadcn/ui（多巴胺配色方案）
- **AI**: Claude API (Anthropic SDK)
- **数据库**: SQLite + Drizzle ORM
- **文件解析**: pdf-parse、mammoth、Claude Vision OCR

## 📦 项目结构

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx            # 首页（用户分流：有简历/无简历）
│   ├── editor/page.tsx     # 简历编辑器（6大板块）
│   ├── analyze/page.tsx    # ATS 分析页
│   ├── generate/page.tsx   # AI 生成向导（6步）
│   ├── templates/page.tsx  # 模板选择
│   └── api/                # API 路由
├── components/             # UI 组件
├── lib/                    # 核心逻辑
│   ├── claude.ts           # Claude API 封装
│   ├── resume-parser.ts    # 文件解析
│   ├── ats-scorer.ts       # ATS 评分引擎
│   └── keyword-extractor.ts # 关键词匹配
├── db/                     # 数据库
└── templates/              # 简历模板
```

## 🖥 演示

| 页面 | 说明 |
|------|------|
| 首页 `/` | 用户分流（有简历 → 上传优化 / 无简历 → AI 生成） |
| AI 生成 `/generate` | 6 步引导式表单，AI 自动生成完整简历 |
| 编辑器 `/editor` | 六大板块独立编辑 + AI 优化 + 导出 |
| ATS 分析 `/analyze` | 简历 vs 职位描述对比评分 |
| 模板 `/templates` | 3 套专业模板可选 |

## 📄 许可证

MIT
