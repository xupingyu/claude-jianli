"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Save,
  Plus,
  Trash2,
  FileText,
  Eye,
  Sparkles,
  PenLine,
  User,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  PlusCircle,
  Download,
  FileCode,
  FileDown,
} from "lucide-react";
import { toast } from "sonner";

interface Section {
  id: string;
  type: string;
  title: string;
  content: string;
}

interface ResumeData {
  id: string;
  title: string;
  content: {
    personalInfo: {
      fullName: string;
      email: string;
      phone: string;
      location: string;
      linkedin?: string;
      website?: string;
      github?: string;
    };
    sections: Section[];
  };
  templateId: string;
}

const SECTION_TYPES: { value: string; label: string; icon: React.ReactNode }[] = [
  { value: "self-eval", label: "自我评价", icon: <User className="h-4 w-4" /> },
  { value: "campus", label: "校园经历", icon: <GraduationCap className="h-4 w-4" /> },
  { value: "internship", label: "实习/工作经历", icon: <Briefcase className="h-4 w-4" /> },
  { value: "projects", label: "项目经历", icon: <FolderGit2 className="h-4 w-4" /> },
  { value: "skills-certs", label: "技能证书", icon: <Wrench className="h-4 w-4" /> },
  { value: "custom", label: "自定义板块", icon: <PlusCircle className="h-4 w-4" /> },
];

const SECTION_LABELS: Record<string, string> = {
  "self-eval": "自我评价",
  campus: "校园经历",
  internship: "实习/工作经历",
  projects: "项目经历",
  "skills-certs": "技能证书",
  summary: "个人简介",
  experience: "工作经历",
  education: "教育背景",
  skills: "技能特长",
  custom: "自定义板块",
};

function EditorContent() {
  const searchParams = useSearchParams();
  const resumeId = searchParams.get("id");

  const [resume, setResume] = useState<ResumeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const [optimizing, setOptimizing] = useState<string | null>(null);

  useEffect(() => {
    if (resumeId) {
      loadResume(resumeId);
    } else {
      // 创建新简历
      createNewResume();
    }
  }, [resumeId]);

  const loadResume = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/resume/${id}`);
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setResume(data);
      if (data.content?.sections?.[0]) {
        setActiveSection(data.content.sections[0].id);
      }
    } catch (err) {
      toast.error("加载简历失败");
    } finally {
      setLoading(false);
    }
  };

  const createNewResume = () => {
    const id = crypto.randomUUID?.() || Math.random().toString(36);
    setResume({
      id,
      title: "未命名简历",
      content: {
        personalInfo: { fullName: "", email: "", phone: "", location: "" },
        sections: [
          { id: crypto.randomUUID?.() || "s1", type: "self-eval", title: "自我评价", content: "" },
          { id: crypto.randomUUID?.() || "s2", type: "campus", title: "校园经历", content: "" },
          { id: crypto.randomUUID?.() || "s3", type: "internship", title: "实习/工作经历", content: "" },
          { id: crypto.randomUUID?.() || "s4", type: "projects", title: "项目经历", content: "" },
          { id: crypto.randomUUID?.() || "s5", type: "skills-certs", title: "技能证书", content: "" },
        ],
      },
      templateId: "modern",
    });
  };

  const save = async () => {
    if (!resume) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/resume/${resume.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: resume.title,
          content: resume.content,
          templateId: resume.templateId,
        }),
      });
      if (!res.ok) throw new Error("保存失败");
      toast.success("简历已保存！");
    } catch (err) {
      toast.error("保存失败");
    } finally {
      setSaving(false);
    }
  };

  const updatePersonalInfo = (field: string, value: string) => {
    if (!resume) return;
    setResume({
      ...resume,
      content: {
        ...resume.content,
        personalInfo: { ...resume.content.personalInfo, [field]: value },
      },
    });
  };

  const updateSection = (id: string, field: string, value: string) => {
    if (!resume) return;
    setResume({
      ...resume,
      content: {
        ...resume.content,
        sections: resume.content.sections.map((s) =>
          s.id === id ? { ...s, [field]: value } : s
        ),
      },
    });
  };

  const addSection = () => {
    if (!resume) return;
    const newSection: Section = {
      id: crypto.randomUUID?.() || Math.random().toString(36),
      type: "custom",
      title: "New Section",
      content: "",
    };
    setResume({
      ...resume,
      content: {
        ...resume.content,
        sections: [...resume.content.sections, newSection],
      },
    });
    setActiveSection(newSection.id);
  };

  const deleteSection = (id: string) => {
    if (!resume) return;
    setResume({
      ...resume,
      content: {
        ...resume.content,
        sections: resume.content.sections.filter((s) => s.id !== id),
      },
    });
  };

  const optimizeSection = async (sectionId: string) => {
    const section = resume?.content.sections.find((s) => s.id === sectionId);
    if (!section || !section.content.trim()) {
      toast.error("区块为空 — 请先填写内容");
      return;
    }

    setOptimizing(sectionId);
    try {
      const res = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId: resume?.id,
          sectionId,
          instruction: "auto",
        }),
      });

      if (!res.ok) throw new Error("优化失败");
      const data = await res.json();

      if (data.suggestions?.length > 0) {
        // 应用第一条建议
        const first = data.suggestions[0];
        updateSection(sectionId, "content", first.optimizedText);
        toast.success("内容已优化！再次点击可获取更多版本。");
      }
    } catch (err: any) {
      toast.error(err.message || "优化失败");
    } finally {
      setOptimizing(null);
    }
  };

  const getSectionIcon = (type: string) => {
    const st = SECTION_TYPES.find((s) => s.value === type);
    return st?.icon || <PlusCircle className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 flex items-center justify-center">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-muted-foreground mb-4">未加载简历</p>
        <Button onClick={createNewResume}>创建新简历</Button>
      </div>
    );
  }

  const activeSectionData = resume.content.sections.find((s) => s.id === activeSection);

  const exportPDF = async () => {
    if (!resume) return;
    try {
      const res = await fetch(`/api/resume/${resume.id}/export-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: resume.templateId }),
      });
      if (!res.ok) throw new Error("导出失败");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${resume.title || "简历"}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF 已导出！");
    } catch (err: any) {
      toast.error(err.message || "PDF 导出失败");
    }
  };

  const exportHTML = async () => {
    if (!resume) return;
    try {
      const res = await fetch(`/api/resume/${resume.id}/export-html`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: resume.templateId }),
      });
      if (!res.ok) throw new Error("导出失败");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${resume.title || "简历"}.html`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("HTML 已导出！");
    } catch (err: any) {
      toast.error(err.message || "HTML 导出失败");
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Input
            value={resume.title}
            onChange={(e) => setResume({ ...resume, title: e.target.value })}
            className="text-xl font-bold border-none shadow-none max-w-xs px-0 h-auto"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={exportPDF}>
            <FileDown className="h-4 w-4 mr-1.5" />
            导出 PDF
          </Button>
          <Button variant="outline" size="sm" onClick={exportHTML}>
            <FileCode className="h-4 w-4 mr-1.5" />
            导出 HTML
          </Button>
          <Button size="sm" onClick={save} disabled={saving}>
            <Save className="h-4 w-4 mr-1.5" />
            {saving ? "保存中..." : "保存"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Sidebar: Sections list */}
        <div className="col-span-12 lg:col-span-3 space-y-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">简历板块</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 px-2">
              {resume.content.sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-left transition-colors ${
                    activeSection === section.id
                      ? "bg-primary/10 text-primary font-medium"
                      : "hover:bg-muted"
                  }`}
                >
                  {getSectionIcon(section.type)}
                  <span className="truncate">{section.title}</span>
                  <Badge variant="outline" className="ml-auto text-xs shrink-0">
                    {SECTION_LABELS[section.type] || section.type}
                  </Badge>
                </button>
              ))}
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start mt-2"
                onClick={addSection}
              >
                <Plus className="h-4 w-4 mr-2" />
                添加板块
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">模板</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant="secondary" className="capitalize">
                {resume.templateId}
              </Badge>
              <Link
                href="/templates"
                className="text-primary underline-offset-4 hover:underline text-sm mt-1 inline-block"
              >
                更换模板 →
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Main Editor */}
        <div className="col-span-12 lg:col-span-9 space-y-6">
          {/* Personal Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <User className="h-4 w-4" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>姓名</Label>
                  <Input
                    value={resume.content.personalInfo.fullName}
                    onChange={(e) => updatePersonalInfo("fullName", e.target.value)}
                    placeholder="张三"
                  />
                </div>
                <div>
                  <Label>邮箱</Label>
                  <Input
                    value={resume.content.personalInfo.email}
                    onChange={(e) => updatePersonalInfo("email", e.target.value)}
                    placeholder="zhangsan@example.com"
                  />
                </div>
                <div>
                  <Label>电话</Label>
                  <Input
                    value={resume.content.personalInfo.phone}
                    onChange={(e) => updatePersonalInfo("phone", e.target.value)}
                    placeholder="138-0000-0000"
                  />
                </div>
                <div>
                  <Label>城市</Label>
                  <Input
                    value={resume.content.personalInfo.location}
                    onChange={(e) => updatePersonalInfo("location", e.target.value)}
                    placeholder="北京"
                  />
                </div>
                <div>
                  <Label>LinkedIn</Label>
                  <Input
                    value={resume.content.personalInfo.linkedin || ""}
                    onChange={(e) => updatePersonalInfo("linkedin", e.target.value)}
                    placeholder="linkedin.com/in/username"
                  />
                </div>
                <div>
                  <Label>GitHub</Label>
                  <Input
                    value={resume.content.personalInfo.github || ""}
                    onChange={(e) => updatePersonalInfo("github", e.target.value)}
                    placeholder="github.com/username"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section Editor */}
          {activeSectionData && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getSectionIcon(activeSectionData.type)}
                    <Input
                      value={activeSectionData.title}
                      onChange={(e) =>
                        updateSection(activeSectionData.id, "title", e.target.value)
                      }
                      className="font-medium border-none shadow-none px-0 h-auto"
                    />
                    <Badge variant="outline" className="text-xs">
                      {SECTION_LABELS[activeSectionData.type] || activeSectionData.type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => optimizeSection(activeSectionData.id)}
                      disabled={optimizing === activeSectionData.id}
                    >
                      <Sparkles className="h-4 w-4 mr-1" />
                      {optimizing === activeSectionData.id ? "优化中..." : "AI 优化"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteSection(activeSectionData.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={activeSectionData.content}
                  onChange={(e) =>
                    updateSection(activeSectionData.id, "content", e.target.value)
                  }
                  placeholder="在此填写内容...使用有力的动词，尽可能量化你的成果。"
                  className="min-h-[300px] font-mono text-sm leading-relaxed resize-y"
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Loading...</div>}>
      <EditorContent />
    </Suspense>
  );
}
