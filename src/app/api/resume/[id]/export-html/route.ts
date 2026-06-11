import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { resumes } from '@/db/schema';
import { eq } from 'drizzle-orm';
import type { ResumeContent } from '@/lib/types';

function generateEditableHTML(content: ResumeContent, templateId: string): string {
  const p = content.personalInfo || {};
  const sections = content.sections || [];

  const primaryColor = templateId === 'classic' ? '#1e293b' : templateId === 'minimal' ? '#0f172a' : '#2563eb';

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${p.fullName || '简历'} - 可编辑版</title>
<style>
  :root {
    --primary: ${primaryColor};
    --bg: #fafafa;
    --card-bg: #ffffff;
    --text: #333333;
    --muted: #777777;
    --border: #e5e5e5;
    --radius: 8px;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif;
    font-size: 15px;
    line-height: 1.7;
    color: var(--text);
    background: var(--bg);
    max-width: 900px;
    margin: 40px auto;
    padding: 0 20px;
  }

  /* Header */
  .resume-header {
    background: var(--card-bg);
    border-radius: var(--radius);
    padding: 32px;
    margin-bottom: 20px;
    text-align: center;
    border: 1px solid var(--border);
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }
  .resume-header h1 {
    font-size: 28px;
    color: var(--primary);
    margin-bottom: 12px;
    letter-spacing: 0.5px;
  }
  .resume-header .contact-grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px 24px;
    font-size: 14px;
    color: var(--muted);
  }

  /* Sections */
  .section-card {
    background: var(--card-bg);
    border-radius: var(--radius);
    padding: 24px 28px;
    margin-bottom: 16px;
    border: 1px solid var(--border);
    box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    transition: box-shadow 0.2s;
  }
  .section-card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .section-card h2 {
    font-size: 16px;
    color: var(--primary);
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 2px solid var(--primary);
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .section-card .content {
    color: var(--text);
    white-space: pre-wrap;
    line-height: 1.8;
  }
  .section-card .content[contenteditable="true"] {
    outline: none;
    border-radius: 4px;
    padding: 4px;
    transition: background 0.15s;
  }
  .section-card .content[contenteditable="true"]:focus {
    background: #f0f7ff;
  }

  /* Print */
  @media print {
    body { background: white; max-width: none; margin: 0; padding: 0; }
    .section-card { box-shadow: none; border: none; margin-bottom: 12px; page-break-inside: avoid; }
  }
</style>
</head>
<body>

<div class="resume-header">
  <h1>${p.fullName || '姓名'}</h1>
  <div class="contact-grid">
    ${p.email ? `<span>📧 ${p.email}</span>` : ''}
    ${p.phone ? `<span>📱 ${p.phone}</span>` : ''}
    ${p.location ? `<span>📍 ${p.location}</span>` : ''}
    ${p.linkedin ? `<span>🔗 <a href="${p.linkedin}">LinkedIn</a></span>` : ''}
    ${p.github ? `<span>💻 <a href="${p.github}">GitHub</a></span>` : ''}
  </div>
</div>

${sections.map((s) => `
<div class="section-card">
  <h2>${s.title}</h2>
  <div class="content" contenteditable="true">${s.content || ''}</div>
</div>
`).join('')}

<p style="text-align:center;color:var(--muted);font-size:12px;margin-top:20px;">
  💡 点击任意内容可直接编辑 · 修改后可用浏览器「打印」→「另存为 PDF」导出
</p>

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
    const html = generateEditableHTML(content, templateId);

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `attachment; filename="${encodeURIComponent((resume.title || '简历') + ' - 可编辑版')}.html"`,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '导出失败' },
      { status: 500 }
    );
  }
}
