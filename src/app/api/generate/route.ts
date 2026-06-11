import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { db } from '@/db';
import { resumes } from '@/db/schema';
import { generateFullResume } from '@/lib/claude';
import type { GenerateFormData } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body: GenerateFormData = await request.json();

    // 基本校验
    if (!body.basicInfo?.fullName) {
      return NextResponse.json({ error: '请填写姓名' }, { status: 400 });
    }
    if (!body.basicInfo?.targetPosition) {
      return NextResponse.json({ error: '请填写目标岗位' }, { status: 400 });
    }

    // 调用 Claude 生成完整简历
    const content = await generateFullResume(body);

    // 构建纯文本用于后续 ATS 分析
    const rawTextParts: string[] = [
      `姓名：${content.personalInfo?.fullName || ''}`,
      `邮箱：${content.personalInfo?.email || ''}`,
      `电话：${content.personalInfo?.phone || ''}`,
      `城市：${content.personalInfo?.location || ''}`,
      `目标岗位：${body.basicInfo.targetPosition}`,
    ];

    for (const section of content.sections || []) {
      rawTextParts.push(`\n【${section.title}】`);
      rawTextParts.push(section.content || '');
    }

    const rawText = rawTextParts.join('\n');

    // 存储到数据库
    const id = uuidv4();
    const now = Date.now();
    const title = `${body.basicInfo.fullName} - ${body.basicInfo.targetPosition}`;

    await db.insert(resumes).values({
      id,
      title,
      content: JSON.stringify(content),
      rawText,
      templateId: 'modern',
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({
      resumeId: id,
      content,
    });
  } catch (error: any) {
    console.error('Generate error:', error);
    return NextResponse.json(
      { error: error.message || '简历生成失败' },
      { status: 500 }
    );
  }
}
