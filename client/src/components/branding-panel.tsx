import { Palette, Image } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import type { FormTheme, RenderStyle, StylePreset } from "@shared/schema";

interface BrandingPanelProps {
  theme?: FormTheme;
  renderStyle?: RenderStyle;
  onThemeChange: (theme: FormTheme) => void;
  onRenderStyleChange: (style: RenderStyle) => void;
}

const themePresets: Record<StylePreset, Omit<FormTheme, "brandName" | "logoUrl" | "stylePreset">> = {
  light: {
    primaryColor: "#111827",
    backgroundColor: "#f9fafb",
    cardColor: "#ffffff",
    textColor: "#111827",
  },
  dark: {
    primaryColor: "#38bdf8",
    backgroundColor: "#0f172a",
    cardColor: "#1e293b",
    textColor: "#f3f4f6",
  },
  clinic: {
    primaryColor: "#0ea5e9",
    backgroundColor: "#e0f2fe",
    cardColor: "#ffffff",
    textColor: "#0f172a",
  },
  medspa: {
    primaryColor: "#fb7185",
    backgroundColor: "#fff1f2",
    cardColor: "#ffffff",
    textColor: "#4a044e",
  },
};

export function BrandingPanel({
  theme = {},
  renderStyle = "classic",
  onThemeChange,
  onRenderStyleChange,
}: BrandingPanelProps) {
  const updateTheme = (updates: Partial<FormTheme>) => {
    onThemeChange({ ...theme, ...updates });
  };

  const handlePresetChange = (preset: StylePreset) => {
    const presetColors = themePresets[preset];
    onThemeChange({
      ...theme,
      stylePreset: preset,
      ...presetColors,
    });
  };

  return (
    <div className="space-y-6">
      <div className="border rounded-lg p-4 bg-card">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-medium">Branding</h3>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="brandName">Brand Name</Label>
            <Input
              id="brandName"
              value={theme.brandName || ""}
              onChange={(e) => updateTheme({ brandName: e.target.value })}
              placeholder="Your company name"
              data-testid="input-brand-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="logoUrl">Logo URL</Label>
            <Input
              id="logoUrl"
              value={theme.logoUrl || ""}
              onChange={(e) => updateTheme({ logoUrl: e.target.value })}
              placeholder="https://example.com/logo.png"
              data-testid="input-logo-url"
            />
          </div>

          <div className="space-y-2">
            <Label>Style Preset</Label>
            <Select
              value={theme.stylePreset || "light"}
              onValueChange={(val) => handlePresetChange(val as StylePreset)}
            >
              <SelectTrigger data-testid="select-style-preset">
                <SelectValue placeholder="Select a preset" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
                <SelectItem value="clinic">Clinic</SelectItem>
                <SelectItem value="medspa">Med Spa</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="primaryColor">Primary Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  id="primaryColor"
                  value={theme.primaryColor || "#111827"}
                  onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                  className="w-8 h-8 rounded border cursor-pointer"
                  data-testid="input-primary-color"
                />
                <Input
                  value={theme.primaryColor || "#111827"}
                  onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                  className="flex-1 text-xs font-mono"
                  data-testid="input-primary-color-text"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="backgroundColor">Background</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  id="backgroundColor"
                  value={theme.backgroundColor || "#f9fafb"}
                  onChange={(e) => updateTheme({ backgroundColor: e.target.value })}
                  className="w-8 h-8 rounded border cursor-pointer"
                  data-testid="input-background-color"
                />
                <Input
                  value={theme.backgroundColor || "#f9fafb"}
                  onChange={(e) => updateTheme({ backgroundColor: e.target.value })}
                  className="flex-1 text-xs font-mono"
                  data-testid="input-background-color-text"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cardColor">Card Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  id="cardColor"
                  value={theme.cardColor || "#ffffff"}
                  onChange={(e) => updateTheme({ cardColor: e.target.value })}
                  className="w-8 h-8 rounded border cursor-pointer"
                  data-testid="input-card-color"
                />
                <Input
                  value={theme.cardColor || "#ffffff"}
                  onChange={(e) => updateTheme({ cardColor: e.target.value })}
                  className="flex-1 text-xs font-mono"
                  data-testid="input-card-color-text"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="textColor">Text Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  id="textColor"
                  value={theme.textColor || "#111827"}
                  onChange={(e) => updateTheme({ textColor: e.target.value })}
                  className="w-8 h-8 rounded border cursor-pointer"
                  data-testid="input-text-color"
                />
                <Input
                  value={theme.textColor || "#111827"}
                  onChange={(e) => updateTheme({ textColor: e.target.value })}
                  className="flex-1 text-xs font-mono"
                  data-testid="input-text-color-text"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border rounded-lg p-4 bg-card">
        <div className="flex items-center gap-2 mb-4">
          <Image className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-medium">Render Style</h3>
        </div>

        <RadioGroup
          value={renderStyle}
          onValueChange={(val) => onRenderStyleChange(val as RenderStyle)}
          className="space-y-3"
        >
          <div className="flex items-start gap-3">
            <RadioGroupItem value="classic" id="classic" data-testid="radio-classic" />
            <div className="space-y-1">
              <Label htmlFor="classic" className="font-medium cursor-pointer">
                Classic
              </Label>
              <p className="text-xs text-muted-foreground">
                Traditional multi-section form layout
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RadioGroupItem value="typeform" id="typeform" data-testid="radio-typeform" />
            <div className="space-y-1">
              <Label htmlFor="typeform" className="font-medium cursor-pointer">
                Typeform
              </Label>
              <p className="text-xs text-muted-foreground">
                One question at a time, full-screen experience
              </p>
            </div>
          </div>
        </RadioGroup>
      </div>
    </div>
  );
}
