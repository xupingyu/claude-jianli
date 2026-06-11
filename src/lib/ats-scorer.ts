import type { ScoreBreakdown } from './types';

// ============================================================
// 规则引擎：ATS 格式化检查
// ============================================================

interface ATSFormatCheck {
  name: string;
  passed: boolean;
  deduction: number;
  message: string;
}

export function checkATSFormatting(rawText: string): {
  checks: ATSFormatCheck[];
  score: number;
} {
  const checks: ATSFormatCheck[] = [];

  // 1. 检查是否有表格迹象（缩进过度的文本块可能是表格）
  const hasTableIndicators = /\t{2,}| {8,}/.test(rawText);
  checks.push({
    name: 'No tables detected',
    passed: !hasTableIndicators,
    deduction: 10,
    message: hasTableIndicators
      ? 'Resume may contain tables which ATS systems cannot parse properly'
      : 'No table formatting detected',
  });

  // 2. 检查特殊字符
  const hasSpecialChars = /[^\x00-\x7F]{3,}/.test(rawText);
  checks.push({
    name: 'Standard characters',
    passed: !hasSpecialChars,
    deduction: 5,
    message: hasSpecialChars
      ? 'Contains special characters that may confuse ATS'
      : 'Uses standard ASCII-compatible characters',
  });

  // 3. 检查简历长度（行数）
  const lines = rawText.split('\n').filter((l) => l.trim());
  const isReasonableLength = lines.length >= 10 && lines.length <= 200;
  checks.push({
    name: 'Appropriate length',
    passed: isReasonableLength,
    deduction: 5,
    message: isReasonableLength
      ? 'Resume length is appropriate'
      : `Resume has ${lines.length} lines — may be too ${lines.length < 10 ? 'short' : 'long'}`,
  });

  // 4. 检查是否有联系方式
  const hasEmail = /[\w.-]+@[\w.-]+\.\w+/.test(rawText);
  const hasPhone = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(rawText);
  checks.push({
    name: 'Contact information',
    passed: hasEmail || hasPhone,
    deduction: 15,
    message: hasEmail || hasPhone
      ? 'Contact information present'
      : 'Missing email or phone number — critical for ATS',
  });

  // 5. 检查常用简历段落标题
  const hasStandardSections =
    /(EXPERIENCE|EDUCATION|SKILLS|SUMMARY|PROJECTS)/i.test(rawText);
  checks.push({
    name: 'Standard section headers',
    passed: hasStandardSections,
    deduction: 5,
    message: hasStandardSections
      ? 'Standard resume section headers found'
      : 'Missing standard section headers — ATS may not parse correctly',
  });

  const totalDeduction = checks
    .filter((c) => !c.passed)
    .reduce((sum, c) => sum + c.deduction, 0);

  return {
    checks,
    score: Math.max(0, 100 - totalDeduction),
  };
}

// ============================================================
// 动词强度检查
// ============================================================

const STRONG_ACTION_VERBS = [
  'accelerated', 'achieved', 'architected', 'automated', 'built',
  'chaired', 'consolidated', 'decreased', 'delivered', 'designed',
  'developed', 'directed', 'drove', 'engineered', 'established',
  'executed', 'expanded', 'generated', 'grew', 'headed',
  'implemented', 'improved', 'increased', 'initiated', 'integrated',
  'launched', 'led', 'managed', 'maximized', 'mentored',
  'negotiated', 'optimized', 'orchestrated', 'overhauled', 'oversaw',
  'pioneered', 'reduced', 'resolved', 'restructured', 'scaled',
  'spearheaded', 'streamlined', 'strengthened', 'transformed', 'unified',
];

const WEAK_VERBS = [
  'worked', 'did', 'made', 'got', 'was', 'were', 'been',
  'helped', 'assisted', 'participated', 'involved', 'responsible',
  'handled', 'took', 'used', 'had', 'has', 'have',
];

export function analyzeActionVerbs(text: string): {
  score: number;
  strongCount: number;
  weakCount: number;
} {
  const words = text.toLowerCase().split(/\s+/);

  let strongCount = 0;
  let weakCount = 0;

  for (const word of words) {
    const clean = word.replace(/[^a-z]/g, '');
    if (STRONG_ACTION_VERBS.includes(clean)) {
      strongCount++;
    }
    if (WEAK_VERBS.includes(clean)) {
      weakCount++;
    }
  }

  const total = strongCount + weakCount;
  const score = total === 0 ? 50 : Math.round((strongCount / total) * 100);

  return { score, strongCount, weakCount };
}

// ============================================================
// 量化成果检查
// ============================================================

export function analyzeQuantifiableResults(text: string): {
  score: number;
  matches: string[];
} {
  // 查找数字/百分比/金额等量化指标
  const patterns = [
    /\d+%/g,              // 百分比
    /\$\d[\d,.]*/g,        // 金额
    /\d+\s*(?:people|users|customers|clients|team|members)/gi, // 人数
    /\d+x\b/gi,            // 倍数
    /increased\s+by\s+\d+/gi,
    /decreased\s+by\s+\d+/gi,
    /reduced\s+by\s+\d+/gi,
    /improved\s+by\s+\d+/gi,
    /saved\s+\$?\d+/gi,
    /generated\s+\$?\d+/gi,
    /managed\s+\$?\d+/gi,
    /budget\s+of\s+\$?\d+/gi,
  ];

  const matches: string[] = [];
  for (const pattern of patterns) {
    const found = text.match(pattern);
    if (found) {
      matches.push(...found);
    }
  }

  // 按量化指标数量打分，每个量化指标 20 分，最多 100
  const score = Math.min(100, matches.length * 20);

  return { score, matches };
}

// ============================================================
// 完整性评分
// ============================================================

export function analyzeCompleteness(rawText: string): {
  score: number;
  present: string[];
  missing: string[];
} {
  const sections = [
    { name: 'Contact Information', pattern: /[\w.-]+@[\w.-]+\.\w+|\(\d{3}\)\s?\d{3}-\d{4}|\+\d{1,3}[\s-]?\d{3}[\s-]?\d{4}/ },
    { name: 'Work Experience', pattern: /(?:WORK\s+)?EXPERIENCE|EMPLOYMENT/i },
    { name: 'Education', pattern: /EDUCATION|UNIVERSITY|COLLEGE|BACHELOR|MASTER|PHD|DEGREE/i },
    { name: 'Skills', pattern: /SKILLS|TECHNICAL\s+SKILLS|COMPETENCIES|PROFICIENCIES/i },
    { name: 'Summary/Objective', pattern: /SUMMARY|PROFILE|OBJECTIVE|ABOUT\s+ME/i },
  ];

  const present: string[] = [];
  const missing: string[] = [];

  for (const section of sections) {
    if (section.pattern.test(rawText)) {
      present.push(section.name);
    } else {
      missing.push(section.name);
    }
  }

  const score = Math.round((present.length / sections.length) * 100);

  return { score, present, missing };
}

// ============================================================
// 综合 ATS 评分
// ============================================================

export function calculateATSScore(rawText: string): {
  score: number;
  breakdown: ScoreBreakdown;
} {
  const formatResult = checkATSFormatting(rawText);
  const verbResult = analyzeActionVerbs(rawText);
  const quantifyResult = analyzeQuantifiableResults(rawText);
  const completenessResult = analyzeCompleteness(rawText);

  const breakdown: ScoreBreakdown = {
    keywordMatch: 0, // 需要与 JD 对比，这里先给默认值
    formatting: formatResult.score,
    completeness: completenessResult.score,
    atsCompatibility: formatResult.score, // 格式分数直接影响 ATS 兼容性
    actionVerbs: verbResult.score,
    quantifiableResults: quantifyResult.score,
  };

  // 综合分数
  const score = Math.round(
    (breakdown.formatting * 0.25 +
      breakdown.completeness * 0.25 +
      breakdown.atsCompatibility * 0.25 +
      breakdown.actionVerbs * 0.15 +
      breakdown.quantifiableResults * 0.10)
  );

  return { score, breakdown };
}
