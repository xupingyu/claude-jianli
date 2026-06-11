import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { resumes } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const result = await db.select().from(resumes).where(eq(resumes.id, id)).get();

    if (!result) {
      return NextResponse.json({ error: '简历未找到' }, { status: 404 });
    }

    return NextResponse.json({
      ...result,
      content: JSON.parse(result.content || '{}'),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '获取简历失败' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updates: Record<string, any> = {
      updatedAt: Date.now(),
    };

    if (body.content !== undefined) {
      updates.content = JSON.stringify(body.content);
    }
    if (body.rawText !== undefined) {
      updates.rawText = body.rawText;
    }
    if (body.title !== undefined) {
      updates.title = body.title;
    }
    if (body.templateId !== undefined) {
      updates.templateId = body.templateId;
    }

    await db.update(resumes).set(updates).where(eq(resumes.id, id));

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '更新简历失败' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.delete(resumes).where(eq(resumes.id, id));
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '删除简历失败' },
      { status: 500 }
    );
  }
}
