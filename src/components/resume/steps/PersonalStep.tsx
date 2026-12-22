import { useRef } from "react";
import { ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Field, SetData } from "./Field";
import { fieldError } from "@/lib/resumeFormat";

interface Props {
  data: ResumeData;
  setData: SetData;
}

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

/** Center-crop to a square and shrink, so the photo is small enough to save in the browser. */
async function toSquarePhoto(file: File, size = 320): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("unreadable"));
      el.src = url;
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    if (!side) throw new Error("unreadable");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function PersonalStep({ data, setData }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const update = (k: keyof ResumeData["personal"], v: string) =>
    setData((d) => ({ ...d, personal: { ...d.personal, [k]: v } }));
  const p = data.personal;

  const onPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      toast.error("Please choose a JPG, PNG or WebP image.");
      return;
    }
    if (f.size > MAX_PHOTO_BYTES) {
      toast.error("That image is larger than 8 MB. Please choose a smaller one.");
      return;
    }
    try {
      update("photo", await toSquarePhoto(f));
    } catch {
      toast.error("That image couldn't be read. Please try another file.");
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
      <div className="md:col-span-2 flex items-center gap-4">
        {p.photo ? (
          <img src={p.photo} alt="Your profile photo" className="w-16 h-16 shrink-0 rounded-full object-cover border" />
        ) : (
          <div className="w-16 h-16 shrink-0 rounded-full bg-secondary flex items-center justify-center text-muted-foreground"><ImagePlus className="w-5 h-5" /></div>
        )}
        <div className="space-y-1">
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => fileRef.current?.click()}>
              {p.photo ? "Replace photo" : "Add photo (optional)"}
            </Button>
            {p.photo && (
              <Button type="button" size="sm" variant="ghost" onClick={() => update("photo", "")}><Trash2 className="w-4 h-4" /> Remove photo</Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 8 MB. It is cropped to a square and stays in your browser.</p>
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onPhoto} aria-label="Profile photo file" />
      </div>

      <Field label="Full Name" error={fieldError.name(p.fullName)}>{(a) => <Input {...a} value={p.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder="Jane Doe" autoComplete="name" />}</Field>
      <Field label="Job Title">{(a) => <Input {...a} value={p.jobTitle} onChange={(e) => update("jobTitle", e.target.value)} placeholder="Senior Product Designer" />}</Field>
      <Field label="Email" error={fieldError.email(p.email)}>{(a) => <Input {...a} type="email" value={p.email} onChange={(e) => update("email", e.target.value)} placeholder="jane@email.com" autoComplete="email" />}</Field>
      <Field label="Phone" error={fieldError.phone(p.phone)}>{(a) => <Input {...a} type="tel" value={p.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+1 555 000 0000" autoComplete="tel" />}</Field>
      <Field label="Location">{(a) => <Input {...a} value={p.location} onChange={(e) => update("location", e.target.value)} placeholder="San Francisco, CA" />}</Field>
      <Field label="Website / Portfolio" error={fieldError.url(p.website)}>{(a) => <Input {...a} value={p.website} onChange={(e) => update("website", e.target.value)} placeholder="janedoe.com" />}</Field>
      <Field label="LinkedIn" className="md:col-span-2" error={fieldError.url(p.linkedin)}>{(a) => <Input {...a} value={p.linkedin} onChange={(e) => update("linkedin", e.target.value)} placeholder="linkedin.com/in/janedoe" />}</Field>

      <div className="md:col-span-2 pt-2 mt-2 border-t">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Personal Details (optional)</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Date of Birth">{(a) => <Input {...a} value={p.dateOfBirth} onChange={(e) => update("dateOfBirth", e.target.value)} placeholder="04-Aug-2001" />}</Field>
          <Field label="Gender">{(a) => <Input {...a} value={p.gender} onChange={(e) => update("gender", e.target.value)} placeholder="Male / Female / Other" />}</Field>
          <Field label="Marital Status">{(a) => <Input {...a} value={p.maritalStatus} onChange={(e) => update("maritalStatus", e.target.value)} placeholder="Unmarried / Married" />}</Field>
          <Field label="Languages Known">{(a) => <Input {...a} value={p.languages} onChange={(e) => update("languages", e.target.value)} placeholder="Hindi, English, Maithili" />}</Field>
        </div>
      </div>
    </div>
  );
}
