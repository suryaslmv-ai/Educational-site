# Drona Tuition Centre — Rebuild Plan

## What I'll build

A React/TanStack port of your uploaded HTML site, kept visually identical (cyan/dark cyberpunk theme, Orbitron/Poppins fonts, particles, intro screen), plus the new features you asked for.

## Pages / structure

```
/                       Landing (intro + entry form + main site sections)
/login                  Student login (name, class, email, phone)
/dashboard/10           10th standard — One Marks only (per subject)
/dashboard/12           12th standard — One Marks only (per subject)
/dashboard/12/test      12th One Marks Online Test (placeholder "Coming Soon" — link wired later)
/subject/:class/:subject  PDF viewer for that subject's One Marks
```

Removed everywhere: "Study Materials" sections and any extra columns on 12th Maths. Each class page lists only **Subjects → One Marks PDF**.

## Login + WhatsApp notification

- Login form collects: **Name, Class (10/12), Email, Phone**.
- On submit:
  1. Save student record to Lovable Cloud (so you also have a dashboard log).
  2. Call a server function that sends a WhatsApp message to **+91 9894294217** via Twilio (your connector) with all student details + timestamp.
  3. Redirect to the matching class dashboard (10 → only 10th subjects, 12 → only 12th subjects).

WhatsApp message template:
> 🔔 New Drona login
> Name: {name}
> Class: {class}
> Email: {email}
> Phone: {phone}
> Time: {timestamp}

## PDFs (One Marks per subject)

- Lovable Cloud Storage bucket `one-marks` (public read).
- Each PDF stored as `{class}/{subject}.pdf` (e.g. `10/maths.pdf`, `12/physics.pdf`).
- Subject card → opens embedded PDF viewer (`<iframe>` of the public URL) with a Download button.
- You upload the 7 PDFs once via an admin upload page (or send them in chat and I'll wire them in).

## 12th Online Test button

- Card on `/dashboard/12` labeled **"12th One Marks Online Test"** marked **Coming Soon** (disabled style).
- When you send the deployed test URL, I swap the `href` in one line.

## Tech / setup needed

1. **Enable Lovable Cloud** — for student login log + PDF storage.
2. **Connect Twilio** — for WhatsApp sending (you said you have it).
3. **You upload the 7 PDFs** in chat with subject + class for each, e.g.:
   - `tamil-10.pdf` → 10th Tamil
   - `english-10.pdf` → 10th English
   - `maths-12.pdf` → 12th Maths
   - …etc.

## What I need from you before I start coding

1. Confirm the **list of subjects** for each class (so cards match your HTML). From your file it looks like: 10th = Tamil, English, Maths, Science, Social. 12th = Tamil, English, Maths, Physics, Chemistry, Biology, Computer Science. **Tell me which 7 subjects** map to your 7 PDFs.
2. **Upload the 7 PDFs** in the next message.
3. Confirm I can **enable Lovable Cloud** and **connect Twilio WhatsApp** now.

Once you reply with the subjects + PDFs + confirmation, I'll build it end-to-end in one go.
