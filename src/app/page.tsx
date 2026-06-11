"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Upload,
  FileText,
  Search,
  Sparkles,
  LayoutTemplate,
  ArrowRight,
  Wand2,
  ClipboardEdit,
  Target,
  Image,
  ClipboardPaste,
  FileUp,
} from "lucide-react";
import { toast } from "sonner";

const features = [
  {
    icon: Search,
    title: "ATS 评分分析",
    description: "详细评估简历在招聘系统中的匹配度，获取分项评分和可操作的改进建议。",
    badge: "AI 驱动",
  },
  {
    icon: Sparkles,
    title: "AI 岗位包装",
    description: "智能改写非正式岗位为行业标准表述，如：奶茶店打工 → 连锁饮品门店运营专员。",
    badge: "独家",
  },
  {
    icon: FileText,
    title: "数据化佐证",
    description: "自动为你的经历添加量化数据，用数字说话，让简历更具说服力。",
    badge: "STAR法则",
  },
  {
    icon: LayoutTemplate,
    title: "六大板块独立优化",
    description: "基本信息、校园经历、实习经历、项目经历、技能证书、自我评价——每个板块独立 AI 优化。",
    badge: "全覆盖",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [showPaste, setShowPaste] = useState(false);
  const [jd, setJd] = useState("");
  const [showJDInput, setShowJDInput] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file);
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/resume/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "上传失败");
      }

      const data = await res.json();
      const formatLabel =
        file.type.startsWith('image/') ? '图片' :
        file.name.endsWith('.pdf') ? 'PDF' : 'Word';

      toast.success(`${formatLabel}简历解析成功！`);

      if (jd.trim()) {
        sessionStorage.setItem("pendingJD", jd.trim());
        router.push(`/analyze?resumeId=${data.resumeId}`);
      } else {
        router.push(`/editor?id=${data.resumeId}`);
      }
    } catch (err: any) {
      toast.error(err.message || "上传简历失败");
    } finally {
      setUploading(false);
    }
  };

  const handlePasteSubmit = async () => {
    if (!pasteText.trim()) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("pasteText", pasteText.trim());

      const res = await fetch("/api/resume/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "解析失败");
      }

      const data = await res.json();
      toast.success("文本简历解析成功！");
      router.push(`/editor?id=${data.resumeId}`);
    } catch (err: any) {
      toast.error(err.message || "文本解析失败");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-4">
              <Sparkles className="h-3 w-3 mr-1" />
              由 Claude AI 驱动 · 支持数据化佐证 + 岗位包装
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              用 AI 优化简历，<span className="text-primary">拿下更多面试机会</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
              选择你的起点——无论你有简历需要定向优化，还是从零开始，AI 都能帮你生成一份专业、数据化、ATS 友好的完美简历。
            </p>

            {/* 用户分流 */}
            <div className="mt-10 grid gap-6 md:grid-cols-2 max-w-2xl mx-auto">
              {/* 路径 A：已有简历 — 多格式输入 */}
              <Card className="relative overflow-hidden border-2 hover:border-primary/50 transition-colors text-left">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                      <ClipboardEdit className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">我有简历</CardTitle>
                      <CardDescription>支持 PDF · Word · 图片 · 粘贴</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {!showPaste && !showJDInput && (
                    <>
                      {/* 上传 PDF/Word */}
                      <div className="relative">
                        <input
                          type="file"
                          id="resume-upload-a"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          accept=".pdf,.docx,.doc"
                          onChange={handleFileUpload}
                          disabled={uploading}
                        />
                        <Button className="w-full" variant="default" disabled={uploading}>
                          <FileUp className="mr-2 h-4 w-4" />
                          上传 PDF / Word
                        </Button>
                      </div>

                      {/* 上传图片 */}
                      <div className="relative">
                        <input
                          type="file"
                          id="resume-image-upload"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                          onChange={handleFileUpload}
                          disabled={uploading}
                        />
                        <Button className="w-full" variant="outline" disabled={uploading}>
                          <Image className="mr-2 h-4 w-4" />
                          上传简历图片 / 截图
                        </Button>
                      </div>

                      {/* 粘贴文本 */}
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => setShowPaste(true)}
                      >
                        <ClipboardPaste className="mr-2 h-4 w-4" />
                        粘贴简历文本
                      </Button>

                      {/* JD 可选 */}
                      <Button
                        variant="ghost"
                        className="w-full"
                        size="sm"
                        onClick={() => setShowJDInput(true)}
                      >
                        <Target className="mr-2 h-4 w-4" />
                        先粘贴职位描述（可选）
                      </Button>
                    </>
                  )}

                  {/* 粘贴文本模式 */}
                  {showPaste && (
                    <>
                      <Textarea
                        value={pasteText}
                        onChange={(e) => setPasteText(e.target.value)}
                        placeholder="直接粘贴你的简历文本...&#10;&#10;AI 会自动识别并结构化你的简历内容。&#10;支持任意格式的纯文本。"
                        className="min-h-[150px] text-sm"
                        autoFocus
                      />
                      <Button className="w-full" onClick={handlePasteSubmit} disabled={uploading || !pasteText.trim()}>
                        <Sparkles className="mr-2 h-4 w-4" />
                        {uploading ? "解析中..." : "AI 智能解析"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full"
                        onClick={() => { setShowPaste(false); setPasteText(""); }}
                      >
                        返回
                      </Button>
                    </>
                  )}

                  {/* JD 模式 */}
                  {showJDInput && !showPaste && (
                    <>
                      <Textarea
                        value={jd}
                        onChange={(e) => setJd(e.target.value)}
                        placeholder="粘贴目标职位描述...&#10;&#10;AI 将针对此JD定向优化你的简历，包括关键词匹配和ATS评分"
                        className="min-h-[120px] text-sm"
                        autoFocus
                      />
                      <div className="relative">
                        <input
                          type="file"
                          id="resume-upload-b"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          accept=".pdf,.docx,.doc,image/png,image/jpeg,image/webp"
                          onChange={handleFileUpload}
                          disabled={uploading}
                        />
                        <Button className="w-full" disabled={uploading}>
                          <Upload className="mr-2 h-4 w-4" />
                          {uploading ? "上传中..." : "上传简历（任意格式）并分析"}
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full"
                        onClick={() => { setShowJDInput(false); setJd(""); }}
                      >
                        返回
                      </Button>
                    </>
                  )}

                  {uploading && (
                    <p className="text-center text-sm text-muted-foreground py-2">
                      <Sparkles className="h-4 w-4 inline animate-pulse mr-1" />
                      AI 正在处理中...
                    </p>
                  )}

                  <div className="space-y-1 pt-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Badge variant="secondary" className="text-[10px] px-1 py-0">AI</Badge>
                      岗位包装 + 数据化佐证 + STAR法则
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Badge variant="secondary" className="text-[10px] px-1 py-0">格式</Badge>
                      图片自动OCR识别 · PDF/Word精准解析
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Badge variant="secondary" className="text-[10px] px-1 py-0">导出</Badge>
                      最终生成 PDF + 可编辑HTML 双版本
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* 路径 B：无简历 */}
              <Card className="relative overflow-hidden border-2 hover:border-primary/50 transition-colors text-left">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-secondary shrink-0">
                      <Wand2 className="h-6 w-6 text-secondary-foreground" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">我没有简历</CardTitle>
                      <CardDescription>填写信息 → AI一键生成完整简历</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    className="w-full"
                    size="lg"
                    variant="secondary"
                    onClick={() => router.push("/generate")}
                  >
                    <Wand2 className="mr-2 h-4 w-4" />
                    AI 一键生成简历
                  </Button>
                  <div className="space-y-1.5 pt-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Badge variant="outline" className="text-[10px] px-1 py-0">6步</Badge>
                      引导式表单，5分钟填写完整信息
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Badge variant="outline" className="text-[10px] px-1 py-0">AI</Badge>
                      自动生成专业数据化标准简历
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Badge variant="outline" className="text-[10px] px-1 py-0">编辑</Badge>
                      生成后可继续精调和优化
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              支持 PDF、DOCX 上传 · 所有数据安全私密 · 可导出 PDF + HTML
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold">一站式简历优化服务</h2>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
            六大板块全覆盖，从岗位包装到数据化佐证，全方位提升简历竞争力。
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title} className="group hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {feature.badge}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 六大板块展示 */}
      <section className="container mx-auto px-4 pb-16">
        <Card className="bg-muted/20">
          <CardContent className="py-8 px-6">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold">六大标准板块，独立AI优化</h3>
              <p className="text-sm text-muted-foreground mt-1">点击每个板块可单独使用 AI 优化，支持中英文双语</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                "基本信息",
                "校园经历",
                "实习经历",
                "项目经历",
                "技能证书",
                "自我评价",
              ].map((label) => (
                <div
                  key={label}
                  className="text-center p-3 rounded-lg bg-background border hover:border-primary/30 transition-colors"
                >
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">独立优化</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 pb-20">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="flex flex-col md:flex-row items-center justify-between gap-6 py-10 px-8">
            <div>
              <h3 className="text-xl font-bold">准备优化你的简历了吗？</h3>
              <p className="text-muted-foreground mt-1">
                无论从零开始还是优化现有简历，AI 都能帮你脱颖而出。
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" size="lg" onClick={() => router.push("/generate")}>
                <Wand2 className="mr-2 h-4 w-4" />
                AI 生成新简历
              </Button>
              <div className="relative">
                <input
                  type="file"
                  id="resume-upload-cta"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  accept=".pdf,.docx,.doc,image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
                <Button size="lg">
                  上传优化 <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 支持格式条 */}
      <section className="container mx-auto px-4 pb-10 text-center">
        <p className="text-xs text-muted-foreground">
          支持格式：
          <Badge variant="outline" className="ml-1 text-[10px]">PDF</Badge>{' '}
          <Badge variant="outline" className="text-[10px]">Word</Badge>{' '}
          <Badge variant="outline" className="text-[10px]">PNG/JPEG 图片</Badge>{' '}
          <Badge variant="outline" className="text-[10px]">纯文本粘贴</Badge>{' '}
          · 由
          <Badge variant="secondary" className="ml-1 text-[10px]">Claude AI 视觉识别</Badge>
          {' '}驱动图片解析
        </p>
      </section>
    </div>
  );
}
