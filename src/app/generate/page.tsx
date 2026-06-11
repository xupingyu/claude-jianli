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
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  User,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Award,
  FileText,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Check,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { GenerateFormData } from "@/lib/types";

const STEPS = [
  { id: 1, title: "基本信息", icon: User, description: "你的个人资料和目标岗位" },
  { id: 2, title: "校园经历", icon: GraduationCap, description: "教育背景和校园活动" },
  { id: 3, title: "实习/工作经历", icon: Briefcase, description: "你的工作和实习经验" },
  { id: 4, title: "项目经历", icon: FolderGit2, description: "做过的项目和成果" },
  { id: 5, title: "技能证书", icon: Award, description: "掌握的技能和获得的证书" },
  { id: 6, title: "自我评价", icon: FileText, description: "你的亮点和职业目标" },
];

export default function GeneratePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [generating, setGenerating] = useState(false);

  const [formData, setFormData] = useState<GenerateFormData>({
    basicInfo: {
      fullName: "",
      email: "",
      phone: "",
      location: "",
      targetPosition: "",
      targetIndustry: "",
    },
    campus: {
      school: "",
      major: "",
      degree: "本科",
      gpa: "",
      graduationYear: "",
      activities: "",
    },
    internships: [],
    projects: [],
    skillsCerts: {
      skills: [],
      certifications: [],
    },
    selfEval: {
      highlights: "",
      careerGoal: "",
    },
  });

  // 临时输入状态
  const [skillInput, setSkillInput] = useState("");
  const [certInput, setCertInput] = useState("");
  const [internshipDraft, setInternshipDraft] = useState({
    company: "",
    position: "",
    startDate: "",
    endDate: "",
    duties: "",
    achievements: "",
  });
  const [projectDraft, setProjectDraft] = useState({
    name: "",
    role: "",
    techStack: "",
    description: "",
    results: "",
  });

  const updateBasicInfo = (field: string, value: string) => {
    setFormData({
      ...formData,
      basicInfo: { ...formData.basicInfo, [field]: value },
    });
  };

  const updateCampus = (field: string, value: string) => {
    setFormData({
      ...formData,
      campus: { ...formData.campus, [field]: value },
    });
  };

  const updateSelfEval = (field: string, value: string) => {
    setFormData({
      ...formData,
      selfEval: { ...formData.selfEval, [field]: value },
    });
  };

  const addSkill = () => {
    if (skillInput.trim()) {
      setFormData({
        ...formData,
        skillsCerts: {
          ...formData.skillsCerts,
          skills: [...formData.skillsCerts.skills, skillInput.trim()],
        },
      });
      setSkillInput("");
    }
  };

  const removeSkill = (index: number) => {
    setFormData({
      ...formData,
      skillsCerts: {
        ...formData.skillsCerts,
        skills: formData.skillsCerts.skills.filter((_, i) => i !== index),
      },
    });
  };

  const addCert = () => {
    if (certInput.trim()) {
      setFormData({
        ...formData,
        skillsCerts: {
          ...formData.skillsCerts,
          certifications: [
            ...formData.skillsCerts.certifications,
            certInput.trim(),
          ],
        },
      });
      setCertInput("");
    }
  };

  const removeCert = (index: number) => {
    setFormData({
      ...formData,
      skillsCerts: {
        ...formData.skillsCerts,
        certifications: formData.skillsCerts.certifications.filter(
          (_, i) => i !== index
        ),
      },
    });
  };

  const addInternship = () => {
    if (internshipDraft.company && internshipDraft.position) {
      setFormData({
        ...formData,
        internships: [
          ...formData.internships,
          { ...internshipDraft },
        ],
      });
      setInternshipDraft({
        company: "",
        position: "",
        startDate: "",
        endDate: "",
        duties: "",
        achievements: "",
      });
      toast.success("已添加实习/工作经历");
    }
  };

  const removeInternship = (index: number) => {
    setFormData({
      ...formData,
      internships: formData.internships.filter((_, i) => i !== index),
    });
  };

  const addProject = () => {
    if (projectDraft.name) {
      setFormData({
        ...formData,
        projects: [...formData.projects, { ...projectDraft }],
      });
      setProjectDraft({
        name: "",
        role: "",
        techStack: "",
        description: "",
        results: "",
      });
      toast.success("已添加项目经历");
    }
  };

  const removeProject = (index: number) => {
    setFormData({
      ...formData,
      projects: formData.projects.filter((_, i) => i !== index),
    });
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "生成失败");
      }

      const data = await res.json();
      toast.success("简历生成成功！正在跳转到编辑器...");
      router.push(`/editor?id=${data.resumeId}`);
    } catch (err: any) {
      toast.error(err.message || "AI 生成失败，请重试");
    } finally {
      setGenerating(false);
    }
  };

  const canProceed = () => {
    if (step === 1) {
      return formData.basicInfo.fullName && formData.basicInfo.targetPosition;
    }
    return true; // 其他步骤可跳过
  };

  // --- Render Steps ---

  const renderStep = () => {
    switch (step) {
      // Step 1: 基本信息
      case 1:
        return (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground mb-2">
              请填写基本信息，AI 将围绕你的目标岗位优化简历。
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>姓名 *</Label>
                <Input
                  value={formData.basicInfo.fullName}
                  onChange={(e) => updateBasicInfo("fullName", e.target.value)}
                  placeholder="张三"
                />
              </div>
              <div>
                <Label>邮箱</Label>
                <Input
                  value={formData.basicInfo.email}
                  onChange={(e) => updateBasicInfo("email", e.target.value)}
                  placeholder="zhangsan@example.com"
                />
              </div>
              <div>
                <Label>电话</Label>
                <Input
                  value={formData.basicInfo.phone}
                  onChange={(e) => updateBasicInfo("phone", e.target.value)}
                  placeholder="138-0000-0000"
                />
              </div>
              <div>
                <Label>城市</Label>
                <Input
                  value={formData.basicInfo.location}
                  onChange={(e) => updateBasicInfo("location", e.target.value)}
                  placeholder="北京"
                />
              </div>
              <div className="col-span-2">
                <Label>目标岗位 *</Label>
                <Input
                  value={formData.basicInfo.targetPosition}
                  onChange={(e) =>
                    updateBasicInfo("targetPosition", e.target.value)
                  }
                  placeholder="如：Java 后端开发工程师"
                />
              </div>
              <div className="col-span-2">
                <Label>目标行业</Label>
                <Input
                  value={formData.basicInfo.targetIndustry}
                  onChange={(e) =>
                    updateBasicInfo("targetIndustry", e.target.value)
                  }
                  placeholder="如：互联网/金融/教育"
                />
              </div>
            </div>
          </div>
        );

      // Step 2: 校园经历
      case 2:
        return (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground mb-2">
              填写教育背景和校园活动，AI 会帮你包装成专业描述。
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>学校</Label>
                <Input
                  value={formData.campus.school}
                  onChange={(e) => updateCampus("school", e.target.value)}
                  placeholder="北京大学"
                />
              </div>
              <div>
                <Label>专业</Label>
                <Input
                  value={formData.campus.major}
                  onChange={(e) => updateCampus("major", e.target.value)}
                  placeholder="计算机科学与技术"
                />
              </div>
              <div>
                <Label>学历</Label>
                <Input
                  value={formData.campus.degree}
                  onChange={(e) => updateCampus("degree", e.target.value)}
                  placeholder="本科"
                />
              </div>
              <div>
                <Label>毕业年份</Label>
                <Input
                  value={formData.campus.graduationYear}
                  onChange={(e) =>
                    updateCampus("graduationYear", e.target.value)
                  }
                  placeholder="2025"
                />
              </div>
              <div className="col-span-2">
                <Label>GPA（选填）</Label>
                <Input
                  value={formData.campus.gpa || ""}
                  onChange={(e) => updateCampus("gpa", e.target.value)}
                  placeholder="3.8/4.0"
                />
              </div>
              <div className="col-span-2">
                <Label>社团活动/竞赛/荣誉</Label>
                <Textarea
                  value={formData.campus.activities || ""}
                  onChange={(e) => updateCampus("activities", e.target.value)}
                  placeholder="描述你参与的社团、竞赛、获得的荣誉等。如：学生会宣传部部长、ACM竞赛省级二等奖..."
                  className="min-h-[100px]"
                />
              </div>
            </div>
          </div>
        );

      // Step 3: 实习/工作经历
      case 3:
        return (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground mb-2">
              填写实习或工作经历。AI 会帮你进行岗位包装和数据化改写（如：奶茶店打工 → 连锁饮品门店运营专员）。
            </p>

            {/* 已添加列表 */}
            {formData.internships.map((exp, i) => (
              <Card key={i} className="bg-muted/30">
                <CardContent className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{exp.position}</p>
                    <p className="text-sm text-muted-foreground">
                      {exp.company} · {exp.startDate} - {exp.endDate}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeInternship(i)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </CardContent>
              </Card>
            ))}

            {/* 添加表单 */}
            <Card>
              <CardContent className="pt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>公司名称</Label>
                    <Input
                      value={internshipDraft.company}
                      onChange={(e) =>
                        setInternshipDraft({
                          ...internshipDraft,
                          company: e.target.value,
                        })
                      }
                      placeholder="如：星巴克"
                    />
                  </div>
                  <div>
                    <Label>岗位</Label>
                    <Input
                      value={internshipDraft.position}
                      onChange={(e) =>
                        setInternshipDraft({
                          ...internshipDraft,
                          position: e.target.value,
                        })
                      }
                      placeholder="如：兼职店员"
                    />
                  </div>
                  <div>
                    <Label>开始时间</Label>
                    <Input
                      value={internshipDraft.startDate}
                      onChange={(e) =>
                        setInternshipDraft({
                          ...internshipDraft,
                          startDate: e.target.value,
                        })
                      }
                      placeholder="2024.03"
                    />
                  </div>
                  <div>
                    <Label>结束时间</Label>
                    <Input
                      value={internshipDraft.endDate}
                      onChange={(e) =>
                        setInternshipDraft({
                          ...internshipDraft,
                          endDate: e.target.value,
                        })
                      }
                      placeholder="2024.09"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label>工作内容（原始描述即可）</Label>
                    <Textarea
                      value={internshipDraft.duties}
                      onChange={(e) =>
                        setInternshipDraft({
                          ...internshipDraft,
                          duties: e.target.value,
                        })
                      }
                      placeholder="如：负责收银、制作饮品、打扫卫生、盘点库存..."
                      className="min-h-[80px]"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label>取得的成果（选填）</Label>
                    <Input
                      value={internshipDraft.achievements}
                      onChange={(e) =>
                        setInternshipDraft({
                          ...internshipDraft,
                          achievements: e.target.value,
                        })
                      }
                      placeholder="如：被评为月度优秀员工"
                    />
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={addInternship}
                  disabled={
                    !internshipDraft.company || !internshipDraft.position
                  }
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  添加经历
                </Button>
              </CardContent>
            </Card>
          </div>
        );

      // Step 4: 项目经历
      case 4:
        return (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground mb-2">
              描述做过的项目（课程项目、个人项目、工作项目均可）。
            </p>

            {formData.projects.map((proj, i) => (
              <Card key={i} className="bg-muted/30">
                <CardContent className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{proj.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {proj.role} · {proj.techStack}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeProject(i)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </CardContent>
              </Card>
            ))}

            <Card>
              <CardContent className="pt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <Label>项目名称</Label>
                    <Input
                      value={projectDraft.name}
                      onChange={(e) =>
                        setProjectDraft({
                          ...projectDraft,
                          name: e.target.value,
                        })
                      }
                      placeholder="如：在线商城系统"
                    />
                  </div>
                  <div>
                    <Label>你的角色</Label>
                    <Input
                      value={projectDraft.role}
                      onChange={(e) =>
                        setProjectDraft({
                          ...projectDraft,
                          role: e.target.value,
                        })
                      }
                      placeholder="如：后端开发"
                    />
                  </div>
                  <div>
                    <Label>技术栈</Label>
                    <Input
                      value={projectDraft.techStack}
                      onChange={(e) =>
                        setProjectDraft({
                          ...projectDraft,
                          techStack: e.target.value,
                        })
                      }
                      placeholder="如：Java, Spring, MySQL"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label>项目描述</Label>
                    <Textarea
                      value={projectDraft.description}
                      onChange={(e) =>
                        setProjectDraft({
                          ...projectDraft,
                          description: e.target.value,
                        })
                      }
                      placeholder="描述项目背景、你做了什么、用了什么技术..."
                      className="min-h-[80px]"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label>项目成果（选填）</Label>
                    <Input
                      value={projectDraft.results}
                      onChange={(e) =>
                        setProjectDraft({
                          ...projectDraft,
                          results: e.target.value,
                        })
                      }
                      placeholder="如：日均访问量1000+，用户好评率95%"
                    />
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={addProject}
                  disabled={!projectDraft.name}
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  添加项目
                </Button>
              </CardContent>
            </Card>
          </div>
        );

      // Step 5: 技能证书
      case 5:
        return (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground mb-2">
              列出你的技能和证书，AI 会帮你按重要性排列和组织。
            </p>

            {/* 技能 */}
            <div>
              <Label>技能</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  placeholder="如：Python"
                  onKeyDown={(e) => e.key === "Enter" && addSkill()}
                />
                <Button variant="outline" onClick={addSkill}>
                  添加
                </Button>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {formData.skillsCerts.skills.map((skill, i) => (
                  <Badge
                    key={i}
                    variant="secondary"
                    className="cursor-pointer hover:bg-destructive/20"
                    onClick={() => removeSkill(i)}
                  >
                    {skill} ×
                  </Badge>
                ))}
              </div>
            </div>

            {/* 证书 */}
            <div className="mt-4">
              <Label>证书</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  value={certInput}
                  onChange={(e) => setCertInput(e.target.value)}
                  placeholder="如：CET-6"
                  onKeyDown={(e) => e.key === "Enter" && addCert()}
                />
                <Button variant="outline" onClick={addCert}>
                  添加
                </Button>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {formData.skillsCerts.certifications.map((cert, i) => (
                  <Badge
                    key={i}
                    variant="outline"
                    className="cursor-pointer hover:bg-destructive/20"
                    onClick={() => removeCert(i)}
                  >
                    {cert} ×
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        );

      // Step 6: 自我评价
      case 6:
        return (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground mb-2">
              描述你的个人亮点和职业目标，AI 将为你的简历生成专业的自我评价。
            </p>
            <div>
              <Label>个人亮点</Label>
              <Textarea
                value={formData.selfEval.highlights}
                onChange={(e) => updateSelfEval("highlights", e.target.value)}
                placeholder="描述你最突出的能力和特点。如：3年Java开发经验、擅长团队协作、学习能力强..."
                className="min-h-[120px]"
              />
            </div>
            <div>
              <Label>职业目标</Label>
              <Textarea
                value={formData.selfEval.careerGoal}
                onChange={(e) => updateSelfEval("careerGoal", e.target.value)}
                placeholder="描述你的职业发展方向。如：希望在人工智能领域深耕，成为资深算法工程师..."
                className="min-h-[100px]"
              />
            </div>
          </div>
        );
    }
  };

  const currentStepInfo = STEPS[step - 1];

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* 进度条 */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {STEPS.map((s) => (
              <div
                key={s.id}
                className={`flex items-center gap-2 ${
                  s.id < step
                    ? "text-primary"
                    : s.id === step
                    ? "text-foreground font-medium"
                    : "text-muted-foreground"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                    s.id < step
                      ? "bg-primary text-primary-foreground"
                      : s.id === step
                      ? "bg-primary/20 text-primary border-2 border-primary"
                      : "bg-muted border"
                  }`}
                >
                  {s.id < step ? <Check className="h-4 w-4" /> : s.id}
                </div>
                <span className="hidden sm:inline text-xs">{s.title}</span>
              </div>
            ))}
          </div>
          <Progress value={(step / 6) * 100} className="h-1.5" />
        </div>

        {/* 当前步骤 */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/10">
                <currentStepInfo.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">
                  Step {step}: {currentStepInfo.title}
                </CardTitle>
                <CardDescription>
                  {currentStepInfo.description}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>{renderStep()}</CardContent>
          <CardFooter className="flex justify-between border-t pt-4">
            <Button
              variant="outline"
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
            >
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              上一步
            </Button>

            {step < 6 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
              >
                下一步
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            ) : (
              <Button onClick={handleGenerate} disabled={generating}>
                {generating ? (
                  <>
                    <Sparkles className="h-4 w-4 mr-1.5 animate-pulse" />
                    AI 正在生成简历...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-1.5" />
                    生成简历
                  </>
                )}
              </Button>
            )}
          </CardFooter>
        </Card>

        {/* 提示 */}
        <p className="text-center text-xs text-muted-foreground mt-4">
          所有信息都可跳过，AI 会自动补充和优化。信息越详细，生成的简历越精准。
        </p>
      </div>
    </div>
  );
}
