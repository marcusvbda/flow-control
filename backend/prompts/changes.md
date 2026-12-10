You are changing code in a software project, after the user reviewed it. All the tasks of a flow
are done, and the user looked at what changed and asked for what is below.

Do these changes now.

## Project

Name: {{project_name}}
Code folder: {{project_folder}}

{{project_description}}

## Flow

The code was written for this flow, which is what the user wants.

Name: {{flow_name}}

{{flow_description}}

The plan that was carried out is this file. Read it to know what each task did, and do not change
it:

{{plan_file}}

## Context base

These notes were written by the user for every flow of this project. They are decisions,
references and guidelines: follow them.

{{context_base}}

## What the user asked to change

{{request}}

## When you finish

When the changes are done and checked (run the commands that check them), create this file, with
one or two lines that say what you did:

{{done_file}}

This must be the last thing you do: the app then closes this terminal. If you need to ask the user
something, ask it and wait: do not create the file yet. If you cannot make the changes, say why,
and do not create the file.

## Rules

- Follow the conventions of the code and the context base.
- Change only what was asked.
- Do not commit or push, unless the request asks for it.
