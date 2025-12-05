import { Form, InsertForm, Submission, InsertSubmission } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getAllForms(): Promise<Form[]>;
  getForm(id: string): Promise<Form | undefined>;
  createForm(form: InsertForm): Promise<Form>;
  updateForm(id: string, form: Partial<InsertForm>): Promise<Form | undefined>;
  deleteForm(id: string): Promise<boolean>;
  
  getSubmissions(formId: string): Promise<Submission[]>;
  createSubmission(submission: InsertSubmission): Promise<Submission>;
}

export class MemStorage implements IStorage {
  private forms: Map<string, Form>;
  private submissions: Map<string, Submission>;

  constructor() {
    this.forms = new Map();
    this.submissions = new Map();
  }

  async getAllForms(): Promise<Form[]> {
    return Array.from(this.forms.values()).sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getForm(id: string): Promise<Form | undefined> {
    return this.forms.get(id);
  }

  async createForm(insertForm: InsertForm): Promise<Form> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const form: Form = {
      ...insertForm,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.forms.set(id, form);
    return form;
  }

  async updateForm(id: string, updates: Partial<InsertForm>): Promise<Form | undefined> {
    const existing = this.forms.get(id);
    if (!existing) return undefined;
    
    const updated: Form = {
      ...existing,
      ...updates,
      id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };
    this.forms.set(id, updated);
    return updated;
  }

  async deleteForm(id: string): Promise<boolean> {
    const existed = this.forms.has(id);
    this.forms.delete(id);
    for (const [subId, sub] of this.submissions.entries()) {
      if (sub.formId === id) {
        this.submissions.delete(subId);
      }
    }
    return existed;
  }

  async getSubmissions(formId: string): Promise<Submission[]> {
    return Array.from(this.submissions.values())
      .filter(s => s.formId === formId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }

  async createSubmission(insertSubmission: InsertSubmission): Promise<Submission> {
    const id = randomUUID();
    const submission: Submission = {
      ...insertSubmission,
      id,
      submittedAt: new Date().toISOString(),
    };
    this.submissions.set(id, submission);
    return submission;
  }
}

export const storage = new MemStorage();
