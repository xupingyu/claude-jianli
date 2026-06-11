import type { KeywordCategory, KeywordMatchResult } from './types';

// ============================================================
// 本地关键词匹配（不依赖 AI）
// ============================================================

// 常见技能词库（英文）
const COMMON_SKILLS = {
  programming: [
    'python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'go', 'golang',
    'rust', 'ruby', 'php', 'swift', 'kotlin', 'scala', 'r', 'matlab', 'perl',
    'sql', 'bash', 'shell', 'powershell', 'dart',
  ],
  web: [
    'react', 'angular', 'vue', 'svelte', 'next.js', 'nuxt', 'node.js', 'express',
    'django', 'flask', 'fastapi', 'spring', 'rails', 'laravel', 'asp.net',
    'html', 'css', 'sass', 'less', 'tailwind', 'bootstrap', 'jquery',
    'graphql', 'rest', 'api', 'websocket', 'grpc',
  ],
  data: [
    'machine learning', 'deep learning', 'nlp', 'computer vision', 'data science',
    'data analysis', 'data engineering', 'etl', 'data warehouse', 'big data',
    'hadoop', 'spark', 'kafka', 'airflow', 'tableau', 'power bi',
    'pandas', 'numpy', 'scikit-learn', 'tensorflow', 'pytorch', 'keras',
  ],
  cloud: [
    'aws', 'azure', 'gcp', 'google cloud', 'cloud computing', 'devops',
    'docker', 'kubernetes', 'jenkins', 'ci/cd', 'terraform', 'ansible',
    'microservices', 'serverless', 'lambda', 'ec2', 's3',
  ],
  soft: [
    'leadership', 'communication', 'teamwork', 'problem solving', 'critical thinking',
    'project management', 'agile', 'scrum', 'stakeholder management', 'mentoring',
    'collaboration', 'adaptability', 'time management', 'presentation', 'negotiation',
    'conflict resolution', 'decision making', 'strategic planning',
  ],
  database: [
    'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'cassandra',
    'dynamodb', 'oracle', 'sql server', 'sqlite', 'neo4j', 'firebase',
    'supabase', 'prisma', 'typeorm', 'drizzle',
  ],
};

export function extractLocalKeywords(text: string): KeywordCategory[] {
  const lowerText = text.toLowerCase();
  const categories: KeywordCategory[] = [];

  const categoryMap: Record<string, string> = {
    programming: 'Programming Languages',
    web: 'Web & Frameworks',
    data: 'Data & AI/ML',
    cloud: 'Cloud & DevOps',
    soft: 'Soft Skills',
    database: 'Databases',
  };

  for (const [key, skills] of Object.entries(COMMON_SKILLS)) {
    const found: string[] = [];
    for (const skill of skills) {
      // 使用词边界匹配，避免部分匹配
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\b`, 'i');
      if (regex.test(lowerText)) {
        found.push(skill);
      }
    }
    if (found.length > 0) {
      categories.push({
        category: categoryMap[key] || key,
        keywords: found,
      });
    }
  }

  return categories;
}

// ============================================================
// 关键词匹配
// ============================================================

export function matchKeywords(
  resumeKeywords: string[],
  jdKeywords: KeywordCategory[]
): KeywordMatchResult {
  const allJDKeywords = jdKeywords.flatMap((c) => c.keywords.map((k) => k.toLowerCase()));
  const uniqueJDKeywords = [...new Set(allJDKeywords)];
  const lowerResumeKeywords = resumeKeywords.map((k) => k.toLowerCase());

  const matched: string[] = [];
  const missing: string[] = [];

  for (const kw of uniqueJDKeywords) {
    if (lowerResumeKeywords.some((rk) => rk.includes(kw) || kw.includes(rk))) {
      matched.push(kw);
    } else {
      missing.push(kw);
    }
  }

  // 部分匹配：JD 的关键词与简历关键词有部分重叠
  const partial: string[] = [];
  for (const kw of missing) {
    const hasPartial = lowerResumeKeywords.some((rk) => {
      const similarity = wordSimilarity(kw, rk);
      return similarity > 0.6;
    });
    if (hasPartial) {
      partial.push(kw);
    }
  }

  // 从 missing 中移除 partial 匹配到的
  const finalMissing = missing.filter((kw) => !partial.includes(kw));
  const matchRate =
    uniqueJDKeywords.length === 0
      ? 0
      : Math.round((matched.length / uniqueJDKeywords.length) * 100);

  return {
    matched,
    missing: finalMissing,
    partial,
    matchRate,
  };
}

// ============================================================
// 简单词相似度（Levenshtein 距离）
// ============================================================

function wordSimilarity(a: string, b: string): number {
  const longer = a.length > b.length ? a : b;
  const shorter = a.length > b.length ? b : a;

  if (longer.length === 0) return 1.0;

  const editDistance = levenshteinDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

// ============================================================
// 合并 AI 和本地关键词
// ============================================================

export function mergeKeywordResults(
  local: KeywordCategory[],
  ai: KeywordCategory[]
): KeywordCategory[] {
  const merged = new Map<string, Set<string>>();

  for (const category of [...local, ...ai]) {
    if (!merged.has(category.category)) {
      merged.set(category.category, new Set());
    }
    const set = merged.get(category.category)!;
    for (const kw of category.keywords) {
      set.add(kw.toLowerCase());
    }
  }

  return Array.from(merged.entries()).map(([category, keywords]) => ({
    category,
    keywords: [...keywords],
  }));
}
