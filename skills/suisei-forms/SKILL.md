---
name: suisei-forms
description: Make, edit, publish and read Suisei forms (the form app at wmcmo.github.io/suisei) through its agent API, by writing the form as markdown. Use when the user asks for a form, survey, questionnaire, sign-up or feedback form, wants to change one ("add a question", "make it one at a time", "take it offline"), or asks what people answered.
---

# Suisei forms

Suisei turns markdown into a form. You write the markdown, send it to the API, and give the user the link.
No browser is needed.

## Setup

The token is in the `SUISEI_TOKEN` environment variable. If it is empty, stop and ask the user for one:
they make it in Suisei (wmcmo.github.io/suisei/app.html), under the account button → Agent tokens →
Make a token. Never print the token or write it into a file or a commit.

```powershell
$base = 'https://ygdzcaneqpgkuumibtga.supabase.co/functions/v1/agent'
$h = @{ Authorization = "Bearer $env:SUISEI_TOKEN" }
```

```bash
base=https://ygdzcaneqpgkuumibtga.supabase.co/functions/v1/agent
curl -s "$base/forms" -H "Authorization: Bearer $SUISEI_TOKEN"
```

**Read `GET $base` first** (no token needed). It returns the current API and the full markdown format.
This file only says how to work; that help is the reference, so the two can't drift apart.

## Making a form

1. Write the markdown. Mark a required question with ` *`, and name every hidden value the link should
   carry (`hidden: source`). Add `runner: one at a time` when the form is short and meant for a phone.
2. `POST $base/forms` with the markdown as the body (`Content-Type: text/markdown; charset=utf-8`).
   Send JSON `{"markdown": ..., "draft": true}` instead when the user wants to look before anyone can answer.
3. Read `warnings` in the reply. Each one is a line that was skipped or changed: fix the markdown and edit
   the form (below) until there are none.
4. Give the user `form_url` (for respondents) and `results_url` (for them alone; never share it).

Send the body as UTF-8 bytes, or non-English text arrives garbled. In PowerShell:

```powershell
$body = [Text.Encoding]::UTF8.GetBytes($md)
Invoke-RestMethod -Method Post "$base/forms" -Headers $h -ContentType 'text/markdown; charset=utf-8' -Body $body
```

## Editing a form

1. `GET $base/forms/<id>` and take its `markdown`. Every line ends with a marker like `{#b3kd9}`.
2. Change the text. **Keep each marker on the line it came with**, even when you reword or move the line:
   the marker is how answers already given stay with their question. A new line gets no marker.
   Never invent a marker or copy one onto another line.
3. `PUT $base/forms/<id>` with the changed markdown. The reply carries the new markdown, with markers
   for the lines you added.
4. A `409` means the edit removes questions that already have answers; the reply lists them and how many
   answers each has. Tell the user and ask. Only after their yes, send `{"markdown": ..., "force": true}`.
   The answers stay stored but stop showing.

To take a form offline or back, `PUT` JSON `{"published": false}` (or `true`).

Branching logic has no markdown yet. Rules on questions you keep survive an edit; rules on a question you
remove are dropped, and a warning says so. Logic is set in the editor.

## Reading answers

`GET $base/forms/<id>/responses` gives each response keyed by question label, with choice ids turned into
their text. `GET $base/forms` lists the user's forms with response counts. Summarise; don't paste every
response back unless asked.
