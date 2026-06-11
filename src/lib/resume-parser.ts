// 此文件仅用于服务端 API 路由，不可在客户端组件中导入
import 'server-only';

import type { ResumeContent, ResumeSection, PersonalInfo } from './types';
import { v4 as uuidv4 } from 'uuid';

// ============================================================
// PDF 解析
// ============================================================

export async function parsePDF(buffer: Buffer): Promise<{ content: ResumeContent; rawText: string }> {
  const pdfParseModule = await import('pdf-parse');
  const pdfParse = (pdfParseModule as any).default || pdfParseModule;
  const data = await pdfParse(buffer);
  const rawText = data.text;

  // 尝试结构化解析
  const content = extractStructuredContent(rawText);

  return { content, rawText };
}

// ============================================================
// DOCX 解析
// ============================================================

export async function parseDOCX(buffer: Buffer): Promise<{ content: ResumeContent; rawText: string }> {
  const mammoth = await import('mammoth');
  const result = await mammoth.extractRawText({ buffer });
  const rawText = result.value;

  const content = extractStructuredContent(rawText);

  return { content, rawText };
}

// ============================================================
// 结构化提取（基于规则 + 启发式）
// ============================================================

function extractStructuredContent(rawText: string): ResumeContent {
  const lines = rawText.split('\n').filter((line) => line.trim().length > 0);

  const personalInfo: PersonalInfo = {
    fullName: '',
    email: '',
    phone: '',
    location: '',
  };

  // 提取邮箱
  const emailMatch = rawText.match(/[\w.-]+@[\w.-]+\.\w+/);
  if (emailMatch) {
    personalInfo.email = emailMatch[0];
  }

  // 提取电话
  const phoneMatch = rawText.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  if (phoneMatch) {
    personalInfo.phone = phoneMatch[0];
  }

  // 提取 LinkedIn
  const linkedinMatch = rawText.match(/linkedin\.com\/in\/[\w-]+/i);
  if (linkedinMatch) {
    personalInfo.linkedin = 'https://' + linkedinMatch[0];
  }

  // 提取 GitHub
  const githubMatch = rawText.match(/github\.com\/[\w-]+/i);
  if (githubMatch) {
    personalInfo.github = 'https://' + githubMatch[0];
  }

  // 假设第一行是姓名
  if (lines.length > 0) {
    const firstLine = lines[0].trim();
    // 如果第一行不是邮箱/电话，可能是名字
    if (!firstLine.includes('@') && !firstLine.match(/^\+?\d/)) {
      personalInfo.fullName = firstLine;
    }
  }

  // 提取位置（城市, 州/省常见模式）
  const locationMatch = rawText.match(/([A-Za-z\s]+,\s*[A-Za-z]{2})/);
  if (locationMatch) {
    personalInfo.location = locationMatch[0];
  }

  // 分段识别
  const sections: ResumeSection[] = [];
  const sectionPatterns: { pattern: RegExp; type: ResumeSection['type'] }[] = [
    { pattern: /(?:PROFESSIONAL\s+)?SUMMARY|PROFILE|OBJECTIVE/i, type: 'summary' },
    { pattern: /(?:WORK\s+)?EXPERIENCE|EMPLOYMENT|PROFESSIONAL\s+BACKGROUND/i, type: 'experience' },
    { pattern: /EDUCATION|ACADEMIC/i, type: 'education' },
    { pattern: /SKILLS|TECHNICAL\s+SKILLS|CORE\s+COMPETENCIES/i, type: 'skills' },
    { pattern: /PROJECTS|PORTFOLIO/i, type: 'projects' },
    { pattern: /CERTIFICATIONS|CERTIFICATES|LICENSES/i, type: 'certifications' },
    { pattern: /LANGUAGES/i, type: 'languages' },
  ];

  // 寻找段落标题和内容
  let currentSection: ResumeSection | null = null;
  let remainingLines = [...lines];

  for (let i = 0; i < remainingLines.length; i++) {
    const line = remainingLines[i];
    const matchedPattern = sectionPatterns.find((sp) => sp.pattern.test(line));

    if (matchedPattern) {
      // 保存前一个 section
      if (currentSection && currentSection.plainText!.trim()) {
        sections.push(currentSection);
      }
      currentSection = {
        id: uuidv4(),
        type: matchedPattern.type,
        title: line.trim(),
        content: '',
        plainText: '',
      };
    } else if (currentSection) {
      currentSection.plainText = currentSection.plainText
        ? currentSection.plainText + '\n' + line
        : line;
      currentSection.content = currentSection.plainText || '';
    }
  }

  // 保存最后一个 section
  if (currentSection && currentSection.plainText?.trim()) {
    sections.push(currentSection);
  }

  // 如果没解析出任何 section，创建默认结构
  if (sections.length === 0) {
    sections.push({
      id: uuidv4(),
      type: 'experience',
      title: 'Content',
      content: rawText,
      plainText: rawText,
    });
  }

  return { personalInfo, sections };
}

// ============================================================
// 文件类型检测
// ============================================================

export function detectFileType(
  filename: string,
  mimeType?: string
): 'pdf' | 'docx' | 'image' | 'unknown' {
  const ext = filename.split('.').pop()?.toLowerCase();
  if (ext === 'pdf' || mimeType === 'application/pdf') return 'pdf';
  if (
    ext === 'docx' ||
    ext === 'doc' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )
    return 'docx';
  if (
    ext === 'png' || ext === 'jpg' || ext === 'jpeg' ||
    ext === 'webp' || ext === 'gif' || ext === 'bmp' ||
    mimeType?.startsWith('image/')
  )
    return 'image';
  return 'unknown';
}
