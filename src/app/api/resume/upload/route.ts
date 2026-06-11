import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { db } from '@/db';
import { resumes } from '@/db/schema';
import { parsePDF, parseDOCX, detectFileType } from '@/lib/resume-parser';
import { extractTextFromImage } from '@/lib/claude';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

const IMAGE_TYPES: Record<string, string> = {
  'image/png': 'image/png',
  'image/jpeg': 'image/jpeg',
  'image/jpg': 'image/jpeg',
  'image/webp': 'image/webp',
  'image/gif': 'image/gif',
  'image/bmp': 'image/bmp',
};

function isImage(mimeType: string): boolean {
  return Object.keys(IMAGE_TYPES).some((t) => mimeType.startsWith(t.split('/')[0] + '/'));
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const pasteText = formData.get('pasteText') as string | null;

    // 粘贴文本模式
    if (pasteText && !file) {
      const { parsePastedText } = await import('@/lib/claude');
      const content = await parsePastedText(pasteText);

      const rawTextParts: string[] = [
        `姓名：${content.personalInfo?.fullName || ''}`,
        `邮箱：${content.personalInfo?.email || ''}`,
        `电话：${content.personalInfo?.phone || ''}`,
      ];
      for (const section of content.sections || []) {
        rawTextParts.push(`\n【${section.title}】`);
        rawTextParts.push(section.content || '');
      }
      const rawText = rawTextParts.join('\n');

      const id = uuidv4();
      const now = Date.now();
      await db.insert(resumes).values({
        id,
        title: content.personalInfo?.fullName ? `${content.personalInfo.fullName} 的简历` : '粘贴的简历',
        content: JSON.stringify(content),
        rawText,
        templateId: 'modern',
        createdAt: now,
        updatedAt: now,
      });

      return NextResponse.json({ resumeId: id, content, rawText });
    }

    if (!file) {
      return NextResponse.json({ error: '未提供文件或文本' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadDir = path.join(process.cwd(), 'data', 'uploads');
    await mkdir(uploadDir, { recursive: true });
    const fileName = `${uuidv4()}-${file.name}`;
    const filePath = path.join(uploadDir, fileName);
    await writeFile(filePath, buffer);

    let content;
    let rawText;
    const fileType = detectFileType(file.name, file.type);

    // 图片 → Claude Vision OCR
    if (isImage(file.type)) {
      const base64 = buffer.toString('base64');
      const mediaType = IMAGE_TYPES[file.type] || 'image/png';
      const result = await extractTextFromImage(base64, mediaType);
      content = result.content;
      rawText = result.rawText;
    }
    // PDF
    else if (fileType === 'pdf') {
      const result = await parsePDF(buffer);
      content = result.content;
      rawText = result.rawText;
    }
    // Word
    else if (fileType === 'docx' || file.name.match(/\.docx?$/i)) {
      const result = await parseDOCX(buffer);
      content = result.content;
      rawText = result.rawText;
    }
    else {
      return NextResponse.json(
        { error: '不支持的文件格式。支持：PDF、Word、图片（PNG/JPEG/WebP）' },
        { status: 400 }
      );
    }

    const id = uuidv4();
    const now = Date.now();

    await db.insert(resumes).values({
      id,
      title: content.personalInfo?.fullName
        ? `${content.personalInfo.fullName} 的简历`
        : file.name.replace(/\.(pdf|docx|doc|png|jpg|jpeg|webp|gif|bmp)$/i, ''),
      content: JSON.stringify(content),
      rawText,
      templateId: 'modern',
      filePath,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({
      resumeId: id,
      content,
      rawText,
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error.message || '文件处理失败' },
      { status: 500 }
    );
  }
}
