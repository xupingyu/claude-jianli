import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { resumes, analyses } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { analyzeATS, extractKeywords } from '@/lib/claude';
import { extractLocalKeywords, matchKeywords, mergeKeywordResults } from '@/lib/keyword-extractor';
import { calculateATSScore } from '@/lib/ats-scorer';
import type { ResumeContent } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { resumeId, jobDescription } = body;

    if (!resumeId || !jobDescription) {
      return NextResponse.json(
        { error: '请提供简历 ID 和职位描述' },
        { status: 400 }
      );
    }

    // 获取简历
    const resume = await db.select().from(resumes).where(eq(resumes.id, resumeId)).get();
    if (!resume) {
      return NextResponse.json({ error: '简历未找到' }, { status: 404 });
    }

    const content: ResumeContent = JSON.parse(resume.content || '{}');
    const rawText = resume.rawText || '';
    const sectionTexts = content.sections?.map((s) => ({
      id: s.id,
      content: s.plainText || s.content || '',
    })) || [];

    // 1. 本地规则评分
    const localScore = calculateATSScore(rawText);

    // 2. 本地关键词提取
    const localKeywords = extractLocalKeywords(rawText);
    const jdLocalKeywords = extractLocalKeywords(jobDescription);

    // 3. AI 深度分析
    let aiAnalysis;
    try {
      aiAnalysis = await analyzeATS(rawText, jobDescription, sectionTexts);
    } catch (aiError) {
      console.error('AI analysis failed, using local analysis only:', aiError);
      // 如果 AI 分析失败，使用本地结果
    }

    // 4. AI 关键词提取
    let aiKeywords: import('@/lib/types').KeywordCategory[] = [];
    try {
      aiKeywords = await extractKeywords(jobDescription);
    } catch {
      aiKeywords = [];
    }

    // 5. 合并关键词
    const mergedKeywords = mergeKeywordResults(jdLocalKeywords, aiKeywords);

    // 6. 关键词匹配
    const allResumeKeywords = localKeywords.flatMap((c) => c.keywords);
    const keywordMatches = matchKeywords(allResumeKeywords, mergedKeywords);

    // 7. 合并结果
    const finalScore = aiAnalysis?.atsScore ?? localScore.score;
    const finalBreakdown = aiAnalysis?.scoreBreakdown ?? localScore.breakdown;
    finalBreakdown.keywordMatch = keywordMatches.matchRate;

    // 8. 保存分析
    const analysisId = uuidv4();
    const now = Date.now();

    await db.insert(analyses).values({
      id: analysisId,
      resumeId,
      jobDescription,
      atsScore: finalScore,
      scoreBreakdown: JSON.stringify(finalBreakdown),
      keywordMatches: JSON.stringify(keywordMatches),
      keywordCategories: JSON.stringify(mergedKeywords),
      suggestions: JSON.stringify(aiAnalysis?.suggestions || []),
      createdAt: now,
    });

    return NextResponse.json({
      analysis: {
        id: analysisId,
        resumeId,
        jobDescription,
        atsScore: finalScore,
        scoreBreakdown: finalBreakdown,
        keywordMatches,
        keywordCategories: mergedKeywords,
        suggestions: aiAnalysis?.suggestions || [],
        createdAt: now,
      },
    });
  } catch (error: any) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: error.message || '分析失败' },
      { status: 500 }
    );
  }
}
