"use client";

import { useState, useEffect } from "react";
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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  LayoutTemplate,
  Check,
  Palette,
  Columns,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  config: {
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
    layout: string;
  };
}

const DEFAULT_TEMPLATES: Template[] = [
  {
    id: "modern",
    name: "现代简约",
    description: "清爽现代的设计风格，适合科技和创意行业。",
    category: "modern",
    config: {
      primaryColor: "#2563eb",
      secondaryColor: "#f8fafc",
      fontFamily: "Inter",
      layout: "single-column",
    },
  },
  {
    id: "classic",
    name: "经典商务",
    description: "传统正式的风格，适合金融、法律和企业岗位。",
    category: "classic",
    config: {
      primaryColor: "#1e293b",
      secondaryColor: "#f1f5f9",
      fontFamily: "Georgia",
      layout: "single-column",
    },
  },
  {
    id: "minimal",
    name: "极简风格",
    description: "极致简洁的设计，纯粹的內容展现，无任何干扰。",
    category: "minimal",
    config: {
      primaryColor: "#0f172a",
      secondaryColor: "#ffffff",
      fontFamily: "Inter",
      layout: "single-column",
    },
  },
];

export default function TemplatesPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string>("modern");

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <LayoutTemplate className="h-6 w-6" />
          简历模板
        </h1>
        <p className="text-muted-foreground mt-1">
          选择适合你行业和风格的模板。
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {DEFAULT_TEMPLATES.map((template) => (
          <Card
            key={template.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selected === template.id
                ? "ring-2 ring-primary border-primary"
                : ""
            }`}
            onClick={() => setSelected(template.id)}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{template.name}</CardTitle>
                {selected === template.id && (
                  <div className="p-1 rounded-full bg-primary">
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </div>
                )}
              </div>
              <CardDescription>{template.description}</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Template Preview */}
              <div
                className="h-48 rounded-lg border overflow-hidden"
                style={{ backgroundColor: template.config.secondaryColor }}
              >
                {/* Mini resume preview */}
                <div className="p-3 h-full flex flex-col gap-2">
                  <div
                    className="h-3 rounded w-1/3"
                    style={{ backgroundColor: template.config.primaryColor }}
                  />
                  <div className="h-2 rounded w-2/3 bg-muted-foreground/20" />
                  <div className="h-2 rounded w-1/2 bg-muted-foreground/20" />
                  <div className="mt-2 h-2 rounded w-1/4 bg-muted-foreground/30" />
                  <div className="h-2 rounded w-full bg-muted-foreground/10" />
                  <div className="h-2 rounded w-5/6 bg-muted-foreground/10" />
                  <div className="h-2 rounded w-4/6 bg-muted-foreground/10" />
                  <div className="mt-2 h-2 rounded w-1/4 bg-muted-foreground/30" />
                  <div className="h-2 rounded w-full bg-muted-foreground/10" />
                  <div className="h-2 rounded w-3/4 bg-muted-foreground/10" />
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <Badge variant="secondary" className="capitalize">
                  {template.category}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Columns className="h-3 w-3" />
                  {template.config.layout}
                </Badge>
              </div>
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button
                className="flex-1"
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/editor?template=${template.id}`);
                }}
              >
                使用此模板
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
