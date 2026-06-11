import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { resumes } from '@/db/schema';
import { eq } from 'drizzle-orm';
import type { ResumeContent } from '@/lib/types';

function generatePrintHTML(content: ResumeContent, templateId: string): string {
  const p = content.personalInfo || {};
  const sections = content.sections || [];

  const primaryColor = templateId === 'classic' ? '#1e293b' : templateId === 'minimal' ? '#0f172a' : '#2563eb';

  const sectionsHTML = sections.map((s) => `
    <div class="section">
      <h2 class="section-title">${s.title}</h2>
      <div class="section-content">${(s.content || '').replace(/\n/g, '<br>')}</div>
    </div>
  `).join('');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${p.fullName || 'Resume'}</title>
<style>
  @page { size: A4; margin: 20mm; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif;
    font-size: 11pt;
    line-height: 1.6;
    color: #333;
    max-width: 210mm;
    margin: 0 auto;
    padding: 20mm;
  }
  .header {
    text-align: center;
    border-bottom: 2px solid ${primaryColor};
    padding-bottom: 16px;
    margin-bottom: 20px;
  }
  .header h1 {
    font-size: 24pt;
    color: ${primaryColor};
    margin-bottom: 8px;
  }
  .header .contact {
    font-size: 10pt;
    color: #666;
    display: flex;
    justify-content: center;
    gap: 16px;
    flex-wrap: wrap;
  }
  .section { margin-bottom: 18px; }
  .section-title {
    font-size: 13pt;
    color: ${primaryColor};
    border-bottom: 1px solid #ddd;
    padding-bottom: 4px;
    margin-bottom: 8px;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .section-content { font-size: 11pt; color: #444; }

  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
</style>
</head>
<body>
<div class="header">
  <h1>${p.fullName || ''}</h1>
  <div class="contact">
    ${p.email ? `<span>📧 ${p.email}</span>` : ''}
    ${p.phone ? `<span>📱 ${p.phone}</span>` : ''}
    ${p.location ? `<span>📍 ${p.location}</span>` : ''}
    ${p.linkedin ? `<span>🔗 ${p.linkedin}</span>` : ''}
    ${p.github ? `<span>💻 ${p.github}</span>` : ''}
  </div>
</div>
${sectionsHTML}
</body>
</html>`;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const templateId = body.templateId || 'modern';

    const resume = await db.select().from(resumes).where(eq(resumes.id, id)).get();
    if (!resume) {
      return NextResponse.json({ error: '简历未找到' }, { status: 404 });
    }

    const content: ResumeContent = JSON.parse(resume.content || '{}');
    const html = generatePrintHTML(content, templateId);

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(resume.title || '简历')}.html"`,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '导出失败' },
      { status: 500 }
    );
  }
}
