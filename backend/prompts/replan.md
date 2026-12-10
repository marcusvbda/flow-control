## This is a replan

There is already a plan in the plan file above. The user read it and rejected it. Rewrite it so
that it answers what the user asks below.

### What the user wants changed

{{feedback}}

### The current plan

~~~~markdown
{{current_plan}}
~~~~

### How to replan

- Change what the user asks for, and whatever that change affects. Keep the rest as it is.
- A task whose status is "done" is already in the code: keep it, with its status and progress,
  unless the user asks to redo it. Every new or changed task starts with status "todo" and
  progress "0%".
- Write the whole plan in a single write of the plan file, replacing it, in the same format. Do
  not edit it piece by piece: the app takes a quiet moment after a change as the end.
