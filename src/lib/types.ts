// ============================================================
// 简历数据结构
// ============================================================

export interface ResumeSection {
  id: string;
  type: SectionType;
  title: string;
  content: string; // HTML content from TipTap
  plainText?: string;
}

export type SectionType =
  | 'self-eval'      // 自我评价
  | 'campus'         // 校园经历
  | 'internship'     // 实习经历
  | 'projects'       // 项目经历
  | 'skills-certs'   // 技能证书
  | 'basic-info'     // 基本信息
  | 'summary'        // 旧：个人简介（兼容）
  | 'experience'     // 旧：工作经历（兼容）
  | 'education'      // 旧：教育背景（兼容）
  | 'skills'         // 旧：技能（兼容）
  | 'certifications' // 旧：证书（兼容）
  | 'languages'      // 旧：语言（兼容）
  | 'custom';        // 自定义

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  website?: string;
  github?: string;
}

export interface ResumeContent {
  personalInfo: PersonalInfo;
  sections: ResumeSection[];
}

export interface Resume {
  id: string;
  title: string;
  content: ResumeContent;
  rawText: string;
  templateId: string;
  filePath?: string;
  createdAt: number;
  updatedAt: number;
}

// ============================================================
// ATS 分析相关
// ============================================================

export interface KeywordCategory {
  category: string;
  keywords: string[];
}

export interface KeywordMatchResult {
  matched: string[];
  missing: string[];
  partial: string[]; // 近义词或部分匹配
  matchRate: number; // 0-100
}

export interface ScoreBreakdown {
  keywordMatch: number;     // 关键词匹配 0-100
  formatting: number;       // 格式得分 0-100
  completeness: number;     // 完整性 0-100
  atsCompatibility: number; // ATS兼容性 0-100
  actionVerbs: number;      // 动词使用 0-100
  quantifiableResults: number; // 量化成果 0-100
}

export interface OptimizationSuggestion {
  id: string;
  sectionId: string;
  originalText: string;
  optimizedText: string;
  explanation: string;
  category: 'wording' | 'action-verb' | 'quantify' | 'brevity' | 'keyword' | 'format';
  applied: boolean;
}

export interface Analysis {
  id: string;
  resumeId: string;
  jobDescription: string;
  atsScore: number;          // 0-100 综合评分
  scoreBreakdown: ScoreBreakdown;
  keywordMatches: KeywordMatchResult;
  keywordCategories: KeywordCategory[];
  suggestions: OptimizationSuggestion[];
  createdAt: number;
}

// ============================================================
// 模板相关
// ============================================================

export interface TemplateConfig {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  sectionSpacing: number;
  showPhoto: boolean;
  layout: 'single-column' | 'two-column';
}

export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail?: string;
  category: 'modern' | 'classic' | 'minimal' | 'creative';
  isPremium: boolean;
  config: TemplateConfig;
}

// ============================================================
// API 请求/响应类型
// ============================================================

export interface UploadResponse {
  resumeId: string;
  content: ResumeContent;
  rawText: string;
}

export interface AnalyzeRequest {
  resumeId: string;
  jobDescription: string;
}

export interface AnalyzeResponse {
  analysis: Analysis;
}

export interface OptimizeRequest {
  resumeId: string;
  sectionId: string;
  instruction?: 'more-concise' | 'more-professional' | 'more-quantified' | 'stronger-verbs' | 'auto';
}

export interface OptimizeResponse {
  suggestions: OptimizationSuggestion[];
}

// ============================================================
// AI 生成向导
// ============================================================

export interface GenerateFormData {
  basicInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedin?: string;
    github?: string;
    targetPosition: string;   // 目标岗位
    targetIndustry: string;   // 目标行业
  };
  campus: {
    school: string;
    major: string;
    degree: string;
    gpa?: string;
    graduationYear: string;
    activities?: string;      // 社团活动、竞赛等
  };
  internships: Array<{
    company: string;
    position: string;
    startDate: string;
    endDate: string;
    duties: string;           // 原始工作内容
    achievements?: string;
  }>;
  projects: Array<{
    name: string;
    role: string;
    techStack: string;
    description: string;
    results?: string;
  }>;
  skillsCerts: {
    skills: string[];         // 技能列表
    certifications: string[]; // 证书列表
  };
  selfEval: {
    highlights: string;       // 个人亮点
    careerGoal: string;       // 职业目标
  };
}

export interface GenerateResponse {
  resumeId: string;
  content: ResumeContent;
}
