import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { 
  ArrowLeft, 
  Check, 
  Globe, 
  Loader2, 
  Plus, 
  Save,
  Eye
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminHeader } from "@/components/admin-header";
import { SectionEditor } from "@/components/section-editor";
import { FormPreviewOverlay } from "@/components/form-preview-overlay";
import { BrandingPanel } from "@/components/branding-panel";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Form, FormSection, FormTheme, RenderStyle } from "@shared/schema";
import { v4 as uuid } from "uuid";

export default function FormBuilder() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState<Form | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      setLocation("/login");
      return;
    }
    setIsAuthenticated(true);
  }, [setLocation]);

  const { data: form, isLoading } = useQuery<Form>({
    queryKey: ["/api/forms", params.id],
    enabled: isAuthenticated === true,
  });

  useEffect(() => {
    if (form && !formData) {
      setFormData(form);
    }
  }, [form]);

  const saveMutation = useMutation({
    mutationFn: async (data: Partial<Form>) => {
      await apiRequest("PUT", `/api/forms/${params.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms", params.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      setHasChanges(false);
      toast({
        title: "Changes saved",
        description: "Your form has been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Save failed",
        description: "Failed to save changes. Please try again.",
        variant: "destructive",
      });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/forms/${params.id}/publish`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms", params.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      if (formData) {
        setFormData({ ...formData, status: "published" });
      }
      toast({
        title: "Form published",
        description: "Your form is now live and accessible via the public link.",
      });
    },
    onError: () => {
      toast({
        title: "Publish failed",
        description: "Failed to publish form. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateFormData = (updates: Partial<Form>) => {
    if (formData) {
      setFormData({ ...formData, ...updates });
      setHasChanges(true);
    }
  };

  const addSection = () => {
    if (!formData) return;
    const newSection: FormSection = {
      id: uuid(),
      title: "New Section",
      fields: [],
    };
    updateFormData({
      sections: [...formData.sections, newSection],
    });
  };

  const updateSection = (index: number, section: FormSection) => {
    if (!formData) return;
    const newSections = [...formData.sections];
    newSections[index] = section;
    updateFormData({ sections: newSections });
  };

  const deleteSection = (index: number) => {
    if (!formData) return;
    updateFormData({
      sections: formData.sections.filter((_, i) => i !== index),
    });
  };

  const handleSectionDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!formData || !over || active.id === over.id) return;

    const oldIndex = formData.sections.findIndex((s) => s.id === active.id);
    const newIndex = formData.sections.findIndex((s) => s.id === over.id);

    if (oldIndex !== -1 && newIndex !== -1) {
      updateFormData({
        sections: arrayMove(formData.sections, oldIndex, newIndex),
      });
    }
  };

  const handleSave = () => {
    if (formData) {
      saveMutation.mutate({
        title: formData.title,
        description: formData.description,
        sections: formData.sections,
        theme: formData.theme,
        renderStyle: formData.renderStyle,
      });
    }
  };

  const handlePublish = async () => {
    if (hasChanges && formData) {
      await saveMutation.mutateAsync({
        title: formData.title,
        description: formData.description,
        sections: formData.sections,
        theme: formData.theme,
        renderStyle: formData.renderStyle,
      });
    }
    publishMutation.mutate();
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <AdminHeader />
        <main className="max-w-6xl mx-auto px-6 py-6">
          <div className="space-y-6">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-6 w-96" />
            <div className="space-y-4">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!formData) {
    return (
      <div className="min-h-screen bg-background">
        <AdminHeader />
        <main className="max-w-6xl mx-auto px-6 py-6">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Form not found</p>
            <Button 
              variant="outline" 
              className="mt-4"
              onClick={() => setLocation("/admin")}
            >
              Back to Dashboard
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />
      
      <div className="sticky top-16 z-40 bg-background border-b">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setLocation("/admin")}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">Form Builder</span>
                <Badge variant={formData.status === "published" ? "default" : "secondary"}>
                  {formData.status === "published" ? "Published" : "Draft"}
                </Badge>
                {hasChanges && (
                  <Badge variant="outline" className="text-xs">Unsaved changes</Badge>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setShowPreview(true)}
              data-testid="button-preview-form"
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button
              variant="outline"
              onClick={handleSave}
              disabled={!hasChanges || saveMutation.isPending}
              data-testid="button-save"
            >
              {saveMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Save
            </Button>
            <Button
              onClick={handlePublish}
              disabled={publishMutation.isPending || (formData.status === "published" && !hasChanges)}
              data-testid="button-publish"
            >
              {publishMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : formData.status === "published" ? (
                <Check className="h-4 w-4 mr-2" />
              ) : (
                <Globe className="h-4 w-4 mr-2" />
              )}
              {formData.status === "published" ? "Update & Publish" : "Publish Form"}
            </Button>
          </div>
        </div>
      </div>
      
      <main className="max-w-6xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="border rounded-lg p-6 bg-card space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Form Title</label>
                <Input
                  value={formData.title}
                  onChange={(e) => updateFormData({ title: e.target.value })}
                  placeholder="Enter form title..."
                  className="text-lg font-semibold"
                  data-testid="input-form-title"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={formData.description || ""}
                  onChange={(e) => updateFormData({ description: e.target.value })}
                  placeholder="Describe your form..."
                  className="resize-none"
                  rows={3}
                  data-testid="input-form-description"
                />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Sections</h2>
              
              {formData.sections.length === 0 ? (
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <p className="text-muted-foreground mb-4">No sections yet</p>
                  <Button onClick={addSection} data-testid="button-add-first-section">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Section
                  </Button>
                </div>
              ) : (
                <>
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleSectionDragEnd}
                  >
                    <SortableContext
                      items={formData.sections.map((s) => s.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-4">
                        {formData.sections.map((section, index) => (
                          <SectionEditor
                            key={section.id}
                            section={section}
                            onUpdate={(updated) => updateSection(index, updated)}
                            onDelete={() => deleteSection(index)}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                  <Button 
                    variant="outline" 
                    className="w-full border-dashed"
                    onClick={addSection}
                    data-testid="button-add-section"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Section
                  </Button>
                </>
              )}
            </div>
          </div>
          
          <div className="lg:col-span-1">
            <div className="sticky top-36 space-y-4">
              <BrandingPanel
                theme={formData.theme}
                renderStyle={formData.renderStyle}
                onThemeChange={(theme: FormTheme) => updateFormData({ theme })}
                onRenderStyleChange={(renderStyle: RenderStyle) => updateFormData({ renderStyle })}
              />

              <div className="border rounded-lg p-4 bg-card">
                <h3 className="font-medium mb-3">Form Stats</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sections</span>
                    <span className="font-medium">{formData.sections.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fields</span>
                    <span className="font-medium">
                      {formData.sections.reduce((acc, s) => acc + s.fields.length, 0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Required</span>
                    <span className="font-medium">
                      {formData.sections.reduce((acc, s) => 
                        acc + s.fields.filter(f => f.required).length, 0
                      )}
                    </span>
                  </div>
                </div>
              </div>
              
              {formData.status === "published" && (
                <div className="border rounded-lg p-4 bg-card">
                  <h3 className="font-medium mb-3">Public Link</h3>
                  <div className="flex items-center gap-2">
                    <Input
                      value={`${window.location.origin}/f/${params.id}`}
                      readOnly
                      className="text-xs"
                      data-testid="input-public-link"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/f/${params.id}`);
                        toast({
                          title: "Copied!",
                          description: "Link copied to clipboard.",
                        });
                      }}
                      data-testid="button-copy-link"
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              <div className="border rounded-lg p-4 bg-card">
                <h3 className="font-medium mb-3">Tips</h3>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>Click section titles to edit them</li>
                  <li>Drag sections or fields to reorder them</li>
                  <li>Click the gear icon to edit field properties</li>
                  <li>Publish to make your form accessible</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      {showPreview && formData && (
        <FormPreviewOverlay
          form={formData}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
}
