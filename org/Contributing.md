# How to contribute to ft_transcendence

This file defines the team standards we agreed on (workflow, code style, and documentation).  
If you want to change a rule, propose it in a comment on this file or in a dedicated GitLab issue.

## Asynchronous work
- We work asynchronously, so information must be available and organized on GitLab.
- Use issues and merge requests as the primary source of truth for work progress.
- Ask quick questions in Discord when needed, but record decisions on GitLab.

## Workflow: idea to merge
- Create a GitLab issue for each feature/fix/task.
- Add labels, assign yourself, and keep the issue updated.
- Open a branch for that issue and work there.
- Open a merge request linked to the issue.
- Mark the merge request as ready when done.
- Assign a reviewer and address review comments before merge.

## Issues
### Naming
Use conventional commit style for issue titles, for example:
- `feat(voip): add voice chat`
- `fix(authentication): empty field bug`
- `docs(backend): design service architecture`

### Discussion
- Keep task-specific discussion in the issue.
- Do not move implementation discussion to the wiki.

## Git and merge requests
- Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
- Work in feature/fix branches, then delete branches after merge.
- Every merge request must be linked to an issue.
- Merge request descriptions must clearly explain what changed and why.

### Conventional commits
Reference: [cheatsheet](https://kapeli.com/cheat_sheets/Conventional_Commits.docset/Contents/Resources/Documents/index)

Commit format:
```text
<type>[optional scope]: <description>

[optional body]

[optional footer]
```

Common types:
- `feat`: new feature
- `fix`: bug fix
- `docs`: documentation-only change
- `refactor`: code change without feature/bug impact
- `style`: formatting/whitespace only
- `perf`: performance improvements
- `test`: tests
- `build`: build system or dependency changes
- `ci`: CI changes
- `chore`: maintenance work
- `revert`: revert a previous commit

Breaking changes:
- Add `!` after the type: `feat(api)!: ...`

Examples:
```text
feat(lang): add Polish language
```

```text
feat(api)!: send an email when a product is shipped
```

```text
revert: revert VOIP fixes that broke backend

Refs: 676104e, a215868
```

## Coding style
### Database conventions
Based on [Database Naming Standards - Ovid](https://dev.to/ovid/database-naming-standards-2061):
- Use `snake_case` for table names.
- Use plural table names (`users`, not `user`).
- Do not use plain `id` for primary keys; prefer explicit names like `user_id`.

### Formatting and linting tools
- `Prettier` is applied to all TypeScript/JavaScript files.

## AI usage
- AI is allowed for assistance, but each contributor must fully understand and explain generated code.
- Never merge code you cannot justify technically.

## Documentation and comments
- Document unclear logic in code comments or `docs/`.
- Keep comments short and focused.
- Use Markdown conventions (see [Markdown-cheatsheet.md](Markdown-cheatsheet.md)).

## Wiki and docs structure
- Project architecture and implementation docs go in `docs/`.
- Generic learning notes/resources can go in the wiki.
- Keep structure simple: `frontend`, `backend`, `infra`.
