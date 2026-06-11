import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { resumes } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { optimizeContent } from '@/lib/claude';
import type { ResumeContent } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { resumeId, sectionId, instruction = 'auto' } = body;

    if (!resumeId || !sectionId) {
      return NextResponse.json(
        { error: '请提供简历 ID 和板块 ID' },
        { status: 400 }
      );
    }

    // 获取简历以获取上下文
    const resume = await db.select().from(resumes).where(eq(resumes.id, resumeId)).get();
    if (!resume) {
      return NextResponse.json({ error: '简历未找到' }, { status: 404 });
    }

    const content: ResumeContent = JSON.parse(resume.content || '{}');
    const section = content.sections?.find((s) => s.id === sectionId);

    if (!section) {
      return NextResponse.json({ error: '板块未找到' }, { status: 404 });
    }

    const sectionText = section.plainText || section.content || '';
    if (!sectionText.trim()) {
      return NextResponse.json(
        { error: '板块内容为空 — 请先填写内容再优化' },
        { status: 400 }
      );
    }

    // 调用 Claude 优化
    const suggestions = await optimizeContent(sectionText, section.type, instruction);

    // 填充 sectionId
    const result = suggestions.map((s) => ({
      ...s,
      sectionId,
    }));

    return NextResponse.json({ suggestions: result });
  } catch (error: any) {
    console.error('Optimize error:', error);
    return NextResponse.json(
      { error: error.message || '优化失败' },
      { status: 500 }
    );
  }
}
