"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Search,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Target,
  Sparkles,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import type { Analysis, Resume } from "@/lib/types";
import { cn, scoreColor, scoreBgColor } from "@/lib/utils";

function AnalyzeContent() {
  const searchParams = useSearchParams();
  const resumeId = searchParams.get("resumeId");

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>(resumeId || "");
  const [jobDescription, setJobDescription] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  useEffect(() => {
    if (resumeId) {
      setSelectedResumeId(resumeId);
      loadResume(resumeId);
    }
  }, [resumeId]);

  const loadResume = async (id: string) => {
    try {
      const res = await fetch(`/api/resume/${id}`);
      if (res.ok) {
        const data = await res.json();
        setResumes([data]);
      }
    } catch {}
  };

  const runAnalysis = async () => {
    if (!selectedResumeId) {
      toast.error("请先选择一份简历");
      return;
    }
    if (!jobDescription.trim()) {
      toast.error("请粘贴职位描述");
      return;
    }

    setAnalyzing(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId: selectedResumeId,
          jobDescription: jobDescription.trim(),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "分析失败");
      }

      const data = await res.json();
      setAnalysis(data.analysis);
      toast.success("分析完成！");
    } catch (err: any) {
      toast.error(err.message || "分析失败");
    } finally {
      setAnalyzing(false);
    }
  };

  const ScoreItem = ({
    label,
    score,
  }: {
    label: string;
    score: number;
  }) => (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-2">
        <Progress value={score} className="w-24 h-2" />
        <span className={cn("text-sm font-medium min-w-[2rem] text-right", scoreColor(score))}>
          {score}
        </span>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Search className="h-6 w-6" />
          ATS 分析 & 关键词匹配
        </h1>
        <p className="text-muted-foreground mt-1">
          将简历与职位描述对比，查看匹配程度，获取优化建议。
        </p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Input Panel */}
        <div className="col-span-12 lg:col-span-5 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Resume</CardTitle>
              <CardDescription>
                {selectedResumeId
                  ? "已选择简历 ✓"
                  : "请先上传或创建一份简历"}
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">职位描述</CardTitle>
              <CardDescription>
                粘贴完整的职位描述以获得最佳分析结果
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here...&#10;&#10;Include the full JD including requirements, qualifications, and responsibilities."
                className="min-h-[300px]"
              />
              <Button
                className="w-full mt-4"
                onClick={runAnalysis}
                disabled={analyzing || !selectedResumeId || !jobDescription.trim()}
              >
                {analyzing ? (
                  <>
                    <Sparkles className="h-4 w-4 mr-2 animate-pulse" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    开始分析
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Results Panel */}
        <div className="col-span-12 lg:col-span-7">
          {!analysis && !analyzing && (
            <div className="flex flex-col items-center justify-center h-full text-center py-20 text-muted-foreground">
              <Target className="h-12 w-12 mb-4 opacity-30" />
              <p className="text-lg">分析结果将显示在这里</p>
              <p className="text-sm max-w-sm">
                上传简历并粘贴职位描述后，点击"开始分析"即可获取
                ATS 评分、关键词匹配和优化建议。
              </p>
            </div>
          )}

          {analyzing && (
            <div className="flex flex-col items-center justify-center h-full py-20">
              <Sparkles className="h-8 w-8 mb-4 animate-pulse text-primary" />
              <p className="text-lg font-medium">正在分析你的简历...</p>
              <p className="text-sm text-muted-foreground">
                正在使用 Claude AI 与职位描述进行对比分析
              </p>
            </div>
          )}

          {analysis && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="w-full">
                <TabsTrigger value="overview" className="flex-1">总览</TabsTrigger>
                <TabsTrigger value="keywords" className="flex-1">关键词</TabsTrigger>
                <TabsTrigger value="suggestions" className="flex-1">优化建议</TabsTrigger>
              </TabsList>

              {/* Overview */}
              <TabsContent value="overview" className="space-y-4 mt-4">
                <Card>
                  <CardHeader className="text-center">
                    <div className="mx-auto mb-4 relative">
                      <div className="w-24 h-24 rounded-full border-4 border-muted flex items-center justify-center">
                        <span className={cn("text-3xl font-bold", scoreColor(analysis.atsScore))}>
                          {analysis.atsScore}
                        </span>
                      </div>
                    </div>
                    <CardTitle>ATS Score</CardTitle>
                    <CardDescription>
                      {analysis.atsScore >= 80
                        ? "匹配度很高！这份简历很可能通过 ATS 筛选。"
                        : analysis.atsScore >= 60
                        ? "匹配度尚可。做一些改进可以提升分数。"
                        : "需要改进。存在较大差距，可能被 ATS 过滤掉。"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {analysis.scoreBreakdown &&
                      Object.entries(analysis.scoreBreakdown).map(([key, val]) => (
                        <ScoreItem
                          key={key}
                          label={key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())}
                          score={val as number}
                        />
                      ))}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Keywords */}
              <TabsContent value="keywords" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">关键词匹配率</CardTitle>
                    <Progress
                      value={analysis.keywordMatches?.matchRate || 0}
                      className="h-3 mt-2"
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      在简历中找到了职位描述 {analysis.keywordMatches?.matchRate || 0}% 的关键词
                    </p>
                  </CardHeader>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium text-green-600 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        已匹配 ({analysis.keywordMatches?.matched?.length || 0})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-1">
                        {analysis.keywordMatches?.matched?.map((kw) => (
                          <Badge key={kw} variant="secondary" className="bg-green-100 text-green-700">
                            {kw}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium text-red-600 flex items-center gap-2">
                        <XCircle className="h-4 w-4" />
                        缺失 ({analysis.keywordMatches?.missing?.length || 0})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-1">
                        {analysis.keywordMatches?.missing?.map((kw) => (
                          <Badge key={kw} variant="secondary" className="bg-red-100 text-red-700">
                            {kw}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {analysis.keywordCategories?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium">
                        按类别分类的关键词
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {analysis.keywordCategories.map((cat) => (
                        <div key={cat.category}>
                          <p className="text-xs font-medium text-muted-foreground mb-1">
                            {cat.category}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {cat.keywords.map((kw) => (
                              <Badge key={kw} variant="outline" className="text-xs">
                                {kw}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Suggestions */}
              <TabsContent value="suggestions" className="space-y-4 mt-4">
                {analysis.suggestions?.length > 0 ? (
                  analysis.suggestions.map((s, i) => (
                    <Card key={s.id || i}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <Badge>
                            {s.category}
                          </Badge>
                          <Badge variant="outline">
                            #{i + 1}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <p className="text-xs text-muted-foreground font-medium mb-1">
                            原文：
                          </p>
                          <p className="text-sm bg-muted p-3 rounded-md">
                            {s.originalText}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-primary font-medium mb-1">
                            优化后：
                          </p>
                          <p className="text-sm bg-primary/5 p-3 rounded-md border border-primary/20">
                            {s.optimizedText}
                          </p>
                        </div>
                        <div className="flex items-start gap-2">
                          <TrendingUp className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                          <p className="text-xs text-muted-foreground">
                            {s.explanation}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    暂无优化建议
                  </p>
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-20 text-center text-muted-foreground">加载中...</div>}>
      <AnalyzeContent />
    </Suspense>
  );
}
