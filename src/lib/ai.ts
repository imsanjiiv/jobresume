import { supabase } from "@/integrations/supabase/client";

export type AIMode = "summary" | "bullets" | "skills" | "improve" | "parse";

export async function callAI(payload: {
  mode: AIMode;
  jobTitle?: string;
  experience?: string;
  summary?: string;
  context?: string;
}): Promise<string> {
  const { data, error } = await supabase.functions.invoke("ai-resume", { body: payload });
  if (error) throw new Error(error.message);
  if ((data as any)?.error) throw new Error((data as any).error);
  return (data as { content: string }).content || "";
}
