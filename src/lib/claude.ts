import Anthropic from '@anthropic-ai/sdk';
import type {
  OptimizationSuggestion,
  ScoreBreakdown,
  KeywordMatchResult,
  KeywordCategory,
  GenerateFormData,
  ResumeContent,
  ResumeSection,
} from './types';
import { v4 as uuidv4 } from 'uuid';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

const CLAUDE_MODEL = 'claude-sonnet-4-20250514';

// ============================================================
// ATS 分析
// ============================================================

interface ATSAnalysisResult {
  atsScore: number;
  scoreBreakdown: ScoreBreakdown;
  keywordMatches: KeywordMatchResult;
  keywordCategories: KeywordCategory[];
  suggestions: OptimizationSuggestion[];
}

export async function analyzeATS(
  resumeText: string,
  jobDescription: string,
  resumeSections: { id: string; content: string }[]
): Promise<ATSAnalysisResult> {
  const systemPrompt = `You are an expert resume analyst and ATS (Applicant Tracking System) specialist. Analyze the resume against the job description and provide a detailed analysis in strict JSON format. Support both Chinese and English resumes — analyze in whatever language the content uses.

Consider these ATS criteria:
1. Keyword match: How well does the resume keywords match the JD?
2. Formatting: Is the resume format ATS-friendly? (no tables, images, complex layouts in original)
3. Completeness: Are all expected resume sections present?
4. ATS compatibility: Will this pass common ATS filters?
5. Action verbs: Are strong action verbs used?
6. Quantifiable results: Are achievements quantified with numbers?

Output JSON with this exact structure:
{
  "atsScore": number (0-100),
  "scoreBreakdown": {
    "keywordMatch": number (0-100),
    "formatting": number (0-100),
    "completeness": number (0-100),
    "atsCompatibility": number (0-100),
    "actionVerbs": number (0-100),
    "quantifiableResults": number (0-100)
  },
  "keywordMatches": {
    "matched": string[],
    "missing": string[],
    "partial": string[],
    "matchRate": number (0-100)
  },
  "keywordCategories": [
    { "category": string, "keywords": string[] }
  ],
  "suggestions": [
    {
      "id": string (crypto.randomUUID style),
      "sectionId": string (match from provided sections),
      "originalText": string (quote from resume),
      "optimizedText": string (improved version),
      "explanation": string (why this change helps),
      "category": "wording" | "action-verb" | "quantify" | "brevity" | "keyword" | "format",
      "applied": false
    }
  ]
}`;

  const sectionsInfo = resumeSections
    .map((s) => `Section ID: ${s.id}\nContent: ${s.content}`)
    .join('\n---\n');

  const userMessage = `RESUME SECTIONS:\n${sectionsInfo}\n\n======\n\nJOB DESCRIPTION:\n${jobDescription}\n\nPlease analyze this resume against the JD and provide your detailed analysis.`;

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  });

  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');

  // Extract JSON from response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse ATS analysis response');
  }

  return JSON.parse(jsonMatch[0]) as ATSAnalysisResult;
}

// ============================================================
// 内容优化
// ============================================================

export async function optimizeContent(
  originalText: string,
  sectionType: string,
  instruction: string = 'auto',
  jobContext?: string
): Promise<OptimizationSuggestion[]> {
  const systemPrompt = `You are an expert resume writer. Improve the given resume text to make it more impactful, professional, and ATS-friendly. Support both Chinese and English resumes — respond in the same language as the input.

Guidelines:
- Use strong action verbs (Led, Architected, Optimized, Spearheaded, etc.) for English; use 负责、主导、设计、优化 etc. for Chinese
- Quantify achievements with numbers when possible
- Remove fluff and weak language
- Keep bullet points concise and powerful
- Tailor language to the job context if provided
- Follow the STAR method (Situation, Task, Action, Result) for experience descriptions

Optimization direction: ${instruction}
- "auto": General improvement
- "more-concise": Make it shorter and punchier
- "more-professional": Use more formal, industry-standard language
- "more-quantified": Add numbers and metrics
- "stronger-verbs": Use more powerful action verbs

Return a JSON array of suggestions:
[
  {
    "id": string (unique),
    "sectionId": string (empty, will be filled by caller),
    "originalText": string (the original text snippet),
    "optimizedText": string (the improved version),
    "explanation": string (brief explanation of changes),
    "category": "wording" | "action-verb" | "quantify" | "brevity" | "keyword" | "format",
    "applied": false
  }
]

Generate 1-3 high-quality suggestions. Each suggestion should be a meaningful improvement, not just cosmetic changes.`;

  let userMessage = `Original text to optimize:\n"""\n${originalText}\n"""\nSection type: ${sectionType}`;
  if (jobContext) {
    userMessage += `\n\nJob context:\n"""\n${jobContext}\n"""`;
  }

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  });

  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');

  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Failed to parse optimization response');
  }

  return JSON.parse(jsonMatch[0]) as OptimizationSuggestion[];
}

// ============================================================
// JD 关键词提取
// ============================================================

export async function extractKeywords(
  jobDescription: string
): Promise<KeywordCategory[]> {
  const systemPrompt = `You are an expert at extracting and categorizing keywords from job descriptions. Extract ALL relevant keywords and categorize them. Support both Chinese and English JDs.

Categories to use (at minimum):
- "Hard Skills": Technical skills, tools, programming languages, software
- "Soft Skills": Interpersonal skills, communication, leadership traits
- "Domain Knowledge": Industry-specific knowledge, methodologies
- "Certifications & Education": Required degrees, certificates, licenses
- "Experience Level": Years of experience, seniority indicators

Return a JSON array:
[
  { "category": "string", "keywords": ["keyword1", "keyword2", ...] }
]

Be thorough — extract every meaningful requirement and qualification.`;

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 2048,
    system: systemPrompt,
    messages: [{ role: 'user', content: jobDescription }],
  });

  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');

  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Failed to parse keyword extraction response');
  }

  return JSON.parse(jsonMatch[0]) as KeywordCategory[];
}

// ============================================================
// 完整简历生成
// ============================================================

export async function generateFullResume(
  formData: GenerateFormData
): Promise<ResumeContent> {
  const systemPrompt = `你是一位资深的专业简历写手和职业顾问。根据用户提供的原始信息，为其生成一份完整、专业、数据化的标准简历。

核心要求：
1. **岗位包装**：将非正式/口语化的岗位名称和描述，改写为行业标准、专业的表述
   - 例："奶茶店打工" → "连锁饮品门店运营专员"
   - 例："发传单" → "线下市场推广执行"
   - 保持真实，不虚构职责，但用专业词汇和行业术语重新表述
2. **数据化佐证**：所有经历描述必须包含可量化的数据
   - 能用数字的地方必须用数字（增长率、数量、频率、规模等）
   - 如用户未提供具体数字，可合理推算范围并标注"约"
   - 例："负责点单和收银" → "日均处理200+订单，管理5000元+日流水"
3. **STAR法则**：每条经历描述遵循 Situation-Task-Action-Result
4. **中文输出**：全程使用专业中文表述

输出严格的 JSON 格式（不要包含 markdown 标记）：

{
  "personalInfo": {
    "fullName": "姓名",
    "email": "邮箱",
    "phone": "电话",
    "location": "城市",
    "linkedin": "",
    "github": ""
  },
  "sections": [
    {
      "id": "自动生成UUID",
      "type": "self-eval",
      "title": "自我评价",
      "content": "200字以内的职业概述（根据目标岗位和行业定制）"
    },
    {
      "id": "自动生成UUID",
      "type": "campus",
      "title": "校园经历",
      "content": "数据化的校园经历描述（含学业、社团、竞赛、荣誉等）"
    },
    {
      "id": "自动生成UUID",
      "type": "internship",
      "title": "实习/工作经历",
      "content": "STAR法则 + 数据化 + 岗位包装后的经历描述"
    },
    {
      "id": "自动生成UUID",
      "type": "projects",
      "title": "项目经历",
      "content": "项目背景、技术栈、个人贡献、量化成果"
    },
    {
      "id": "自动生成UUID",
      "type": "skills-certs",
      "title": "技能证书",
      "content": "技能列表（按熟练程度排列）+ 证书列表"
    }
  ]
}`;

  const userMessage = `请根据以下信息生成完整简历：

【基本信息】
姓名：${formData.basicInfo.fullName}
邮箱：${formData.basicInfo.email}
电话：${formData.basicInfo.phone}
城市：${formData.basicInfo.location}
目标岗位：${formData.basicInfo.targetPosition}
目标行业：${formData.basicInfo.targetIndustry}

【校园经历】
学校：${formData.campus.school}
专业：${formData.campus.major}
学历：${formData.campus.degree}
毕业年份：${formData.campus.graduationYear}
社团/活动/竞赛：${formData.campus.activities || '无'}

【实习/工作经历】
${formData.internships.map((exp, i) => `
经历${i + 1}：
- 公司：${exp.company}
- 岗位：${exp.position}
- 时间：${exp.startDate} 至 ${exp.endDate}
- 原始工作内容：${exp.duties}
- 取得的成果：${exp.achievements || '无'}
`).join('\n') || '无实习经历'}

【项目经历】
${formData.projects.map((proj, i) => `
项目${i + 1}：
- 项目名：${proj.name}
- 担任角色：${proj.role}
- 技术栈：${proj.techStack}
- 项目描述：${proj.description}
- 项目成果：${proj.results || '无'}
`).join('\n') || '无项目经历'}

【技能证书】
技能：${formData.skillsCerts.skills.join('、') || '无'}
证书：${formData.skillsCerts.certifications.join('、') || '无'}

【自我评价参考】
个人亮点：${formData.selfEval.highlights || '无'}
职业目标：${formData.selfEval.careerGoal || '无'}

请严格按照 JSON 格式输出完整简历。`;

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  });

  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('简历生成响应解析失败');
  }

  const result = JSON.parse(jsonMatch[0]) as ResumeContent;

  // 为每个 section 生成 ID
  result.sections = result.sections.map((s) => ({
    ...s,
    id: s.id || uuidv4(),
    plainText: s.content,
  }));

  return result;
}

// ============================================================
// 岗位包装（独立函数，用于优化已有简历时的岗位名改写）
// ============================================================

export async function packageJobTitle(
  rawPosition: string,
  rawDuties: string,
  company?: string
): Promise<{ packagedTitle: string; packagedDuties: string; explanation: string }> {
  const systemPrompt = `你是专业的职业发展顾问。将用户提供的非正式/口语化岗位名称和工作内容进行专业包装。

规则：
1. 将非正式岗位名改为行业标准、ATS 友好的专业表述
2. 将模糊的工作内容改写为数据化、成果导向的描述
3. 保持真实可信，不虚构完全不存在的事情
4. 如果原始描述缺少数据，合理推算并用"约"标注

输出 JSON：
{
  "packagedTitle": "包装后的专业岗位名",
  "packagedDuties": "数据化、专业化的职责描述",
  "explanation": "简短的修改说明"
}`;

  const userMessage = `原始岗位：${rawPosition}
${company ? `公司：${company}` : ''}
原始工作内容：${rawDuties}

请对以上岗位进行专业包装。`;

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 2048,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  });

  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('岗位包装响应解析失败');
  }

  return JSON.parse(jsonMatch[0]);
}

// ============================================================
// 图片文字提取（Claude Vision）
// ============================================================

export async function extractTextFromImage(
  imageBase64: string,
  mediaType: string = 'image/png'
): Promise<{ rawText: string; content: ResumeContent }> {
  const systemPrompt = `你是一位专业的简历信息提取专家。从图片中提取所有文字信息，并将其整理为结构化的简历数据。

请仔细识别图片中的所有文字（包括手写体、表格、列表等），然后按以下 JSON 格式输出：

{
  "personalInfo": {
    "fullName": "从图片中提取的姓名",
    "email": "邮箱地址",
    "phone": "电话号码",
    "location": "所在城市",
    "linkedin": "",
    "github": ""
  },
  "sections": [
    {
      "id": "自动生成",
      "type": "self-eval|campus|internship|projects|skills-certs",
      "title": "段落标题（保持原文）",
      "content": "段落完整内容，保留所有原始信息"
    }
  ],
  "rawText": "所有提取出来的完整纯文本（保留原文格式）"
}

规则：
1. 尽量保持原始文字不变，特别是数字和专有名词
2. 如果图片模糊或无法识别某些文字，标注[无法识别]
3. 将不同段落／模块正确分类为对应的 section type
4. 个人信息单独提取到 personalInfo 中`;

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    system: systemPrompt,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mediaType as any,
              data: imageBase64,
            },
          },
          {
            type: 'text',
            text: '请从这张简历图片中提取所有文字，按 JSON 格式输出结构化数据。',
          },
        ],
      },
    ],
  });

  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('图片文字提取失败，请确认图片清晰度');
  }

  const result = JSON.parse(jsonMatch[0]);
  const rawText: string = result.rawText || '';

  // 构建 ResumeContent
  const content: ResumeContent = {
    personalInfo: result.personalInfo || {
      fullName: '',
      email: '',
      phone: '',
      location: '',
    },
    sections: (result.sections || []).map((s: any, i: number) => ({
      ...s,
      id: s.id || uuidv4(),
      plainText: s.content || '',
    })),
  };

  return { rawText, content };
}

// ============================================================
// 粘贴文本解析（用 AI 结构化粘贴的纯文本简历）
// ============================================================

export async function parsePastedText(
  rawText: string
): Promise<ResumeContent> {
  const systemPrompt = `你是一位专业的简历信息提取专家。将用户粘贴的纯文本简历转换为结构化的 JSON 格式。

分析文本，识别以下模块并分类：
- 自我评价 / 个人简介 / 求职意向 → type: "self-eval"
- 校园经历 / 教育背景 → type: "campus"
- 实习/工作经历 → type: "internship"
- 项目经历 → type: "projects"
- 技能证书 / 语言能力 → type: "skills-certs"

提取个人信息：姓名、邮箱、电话、城市

输出严格 JSON：
{
  "personalInfo": { "fullName": "", "email": "", "phone": "", "location": "", "linkedin": "", "github": "" },
  "sections": [
    { "id": "uuid", "type": "...", "title": "原标题", "content": "完整内容" }
  ]
}

保持原文内容不变，只做结构化分类。`;

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: rawText }],
  });

  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('文本解析失败');
  }

  const result = JSON.parse(jsonMatch[0]);
  return {
    personalInfo: result.personalInfo || { fullName: '', email: '', phone: '', location: '' },
    sections: (result.sections || []).map((s: any) => ({
      ...s,
      id: s.id || uuidv4(),
      plainText: s.content || '',
    })),
  };
}
