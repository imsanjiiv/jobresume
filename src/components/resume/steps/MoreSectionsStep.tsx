import { CustomItem, CustomSection, ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { LayoutList, Plus, Trash2 } from "lucide-react";
import { moveById } from "@/lib/resumeFormat";
import { newId } from "@/lib/resumeData";
import { EmptyState, Field, ItemCard, SetData } from "./Field";

interface Props {
  data: ResumeData;
  setData: SetData;
}

const PRESETS = ["Achievements", "Awards", "Internships", "Publications", "Languages", "Volunteer Work", "References"];
const blankItem = (): CustomItem => ({ id: newId(), title: "", subtitle: "", date: "", description: "" });

export function MoreSectionsStep({ data, setData }: Props) {
  const sections = data.customSections;
  const patchSection = (id: string, fn: (s: CustomSection) => CustomSection) =>
    setData((d) => ({ ...d, customSections: d.customSections.map((s) => (s.id === id ? fn(s) : s)) }));
  const addSection = (title: string) =>
    setData((d) => ({ ...d, customSections: [...d.customSections, { id: newId(), title, items: [blankItem()] }] }));
  const patchItem = (sid: string, iid: string, patch: Partial<CustomItem>) =>
    patchSection(sid, (s) => ({ ...s, items: s.items.map((it) => (it.id === iid ? { ...it, ...patch } : it)) }));

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <p className="field-label mb-2">Add any extra section your resume needs. You choose the heading.</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.filter((t) => !sections.some((s) => s.title.toLowerCase() === t.toLowerCase())).map((t) => (
            <Button key={t} size="sm" variant="outline" onClick={() => addSection(t)}><Plus className="w-3.5 h-3.5" /> {t}</Button>
          ))}
          <Button size="sm" variant="outline" onClick={() => addSection("Custom Section")}><Plus className="w-3.5 h-3.5" /> Custom section</Button>
        </div>
      </div>

      {sections.map((s) => (
        <div key={s.id} className="rounded-xl border p-3 sm:p-4 space-y-3 bg-muted/50">
          <div className="flex items-end gap-2">
            <Field label="Section heading" className="flex-1">
              {(a) => <Input {...a} value={s.title} onChange={(e) => patchSection(s.id, (x) => ({ ...x, title: e.target.value }))} placeholder="Achievements" />}
            </Field>
            <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" title="Delete section (you can undo this)" aria-label={`Delete section ${s.title || "untitled"}`}
              onClick={() => setData((d) => ({ ...d, customSections: d.customSections.filter((x) => x.id !== s.id) }))}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          {s.items.map((it, i) => (
            <ItemCard
              key={it.id}
              label={`${s.title || "Entry"} ${i + 1}`}
              heading={it.title}
              summary={[it.subtitle, it.date].filter((v) => v.trim()).join(" · ")}
              defaultOpen={!it.title.trim()}
              onUp={i > 0 ? () => patchSection(s.id, (x) => ({ ...x, items: moveById(x.items, it.id, -1) })) : undefined}
              onDown={i < s.items.length - 1 ? () => patchSection(s.id, (x) => ({ ...x, items: moveById(x.items, it.id, 1) })) : undefined}
              onRemove={() => patchSection(s.id, (x) => ({ ...x, items: x.items.filter((y) => y.id !== it.id) }))}
            >
              <div className="form-grid">
                <Field label="Title">{(a) => <Input {...a} value={it.title} onChange={(e) => patchItem(s.id, it.id, { title: e.target.value })} placeholder="Employee of the Year" />}</Field>
                <Field label="Organisation / detail">{(a) => <Input {...a} value={it.subtitle} onChange={(e) => patchItem(s.id, it.id, { subtitle: e.target.value })} placeholder="Acme Corp" />}</Field>
                <Field label="Date (optional)">{(a) => <Input {...a} value={it.date} onChange={(e) => patchItem(s.id, it.id, { date: e.target.value })} placeholder="2023" />}</Field>
              </div>
              <Field label="Details (optional, one point per line)">{(a) => <Textarea {...a} rows={2} value={it.description} onChange={(e) => patchItem(s.id, it.id, { description: e.target.value })} />}</Field>
            </ItemCard>
          ))}
          <Button variant="outline" size="sm" className="w-full" onClick={() => patchSection(s.id, (x) => ({ ...x, items: [...x.items, blankItem()] }))}>
            <Plus className="w-4 h-4" /> Add entry
          </Button>
        </div>
      ))}
      {sections.length === 0 && (
        <EmptyState icon={LayoutList} title="No extra sections">
          <p>Optional. Nothing here appears on your resume until you add it. Internships, achievements and volunteer work are good choices if you have little work experience.</p>
        </EmptyState>
      )}
    </div>
  );
}
