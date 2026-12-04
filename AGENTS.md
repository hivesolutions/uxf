# AGENTS.md file

## Formatting

Always format the code before commiting using, making sure that the JavaScript code is properly formatted using:

```bash
yarn install
yarn run pretty
```

## Testing

To run the custom suite of unit test for UX Framework use the following sequence of commands that will initialize the submodules, install dependencies and run the appropriate test suite (last command).

Try to run the unit tests whenever making changes to the codebase, before commiting new code.

```bash
git submodule update --init --recursive
yarn install
yarn test
```

## Style Guide

- Always update `CHANGELOG.md` according to semantic versioning, mentioning your changes in the unreleased section.
- Write commit messages using [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
- Never bump the internal package version in `package.json`. This is handled automatically by the release process.
- JavaScript, CSS, JSON and Vue files use CRLF as the line ending.
- The style should respect the "pretty" formatting.
- The implementation should be done in a way that is compatible with the existing codebase.
- The commenting style of the project is unique, try to keep commenting style consistent.
- The JavaScript of the framework (the `.part.js` files joined into `ux.js`) is kept legacy (ES5): use `var` (never `let` or `const`), function expressions and string concatenation, with no arrow functions, template literals, classes, destructuring, default parameters, spread or `async`/`await`. The tests, the `index.js` module files, the Vue files and the webpack configurations keep their current style.
- The CSS is kept legacy as well: no flexbox, grid, custom properties (`var()`), `calc()` or `@supports`, laying out with floats, `inline-block`, tables and positioning. The CSS3 already used across UX Framework (transitions, transforms, animations, `border-radius`, `box-shadow` and media queries) remains allowed.

## Submodules and Binaries

UX Framework depends on three Git submodules:

- `util` - [JS Util](https://github.com/hivesolutions/js-util), whose libraries are joined into `ux.js`.
- `jutil` - [jQuery Util](https://github.com/hivesolutions/jquery-util), whose communication library is joined into `ux.js`.
- `bin` - [UX Framework Binaries](https://github.com/hivesolutions/uxf-bin), the built bundles (`ux.js`, `ux.css` and the ones of each style, with their minified and compressed versions) used by the projects that depend on UX Framework.

The bundles are built from the `ux.join.json` files (of the `js`, `css` and `styles/*/css` directories), each one listing the parts of its bundles and writing them into the `bin` submodule. A new part (eg: the file of a new component) must be added to every bundle of its `ux.join.json` file.

Whenever a change affects the JavaScript or the CSS, rebuild the bundles with [Admin Scripts](https://github.com/hivesolutions/admin-scripts):

```bash
pip install admin-scripts
(cd js && python -m admin_scripts.base.join ux.join.json)
(cd css && python -m admin_scripts.base.join ux.join.json)
for style in styles/*/css; do (cd $style && python -m admin_scripts.base.join ux.join.json); done
```

Then commit the new bundles in the `bin` submodule (`chore: new binaries`), open a pull request for them in UX Framework Binaries and point the `bin` submodule of UX Framework to that commit (`chore: Update bin with ...`).

## Commit Messages

This project follows [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) with the following structure:

```text
<type>: <description>

<body>
```

### Commit Types

| Type       | Description                                             |
| ---------- | ------------------------------------------------------- |
| `feat`     | A new feature or functionality                          |
| `fix`      | A bug fix                                               |
| `docs`     | Documentation only changes                              |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `chore`    | Maintenance tasks, dependency updates, build changes    |
| `test`     | Adding or updating tests                                |
| `version`  | Version bump commits (reserved for releases)            |

### Guidelines

- Use lowercase for the type prefix.
- Use imperative mood in the description (e.g., "Add feature" not "Added feature").
- Keep the first line under 50 characters.
- Reference issue/PR numbers when applicable using `(#123)` at the end.
- For version releases, use the format `version: X.Y.Z`.
- Add an extra newline between subject and body.
- Make the body a series of bullet points about the commit.
- Be descriptive always making use of the body of the message.

### Examples

```text
feat: Add user authentication with OAuth 2.0 support (#138)
fix: Resolve race condition in database connection pool
docs: Add API endpoint documentation for v2 routes
refactor: Extract validation logic into reusable utility module
chore: Update dependencies to latest stable versions
test: Add integration tests for payment processing flow
version: 1.8.0
```

## Pre-Commit Checklist

Before committing, ensure that the following operations items check:

- [ ] Code is formatted with `yarn run pretty`
- [ ] Lint passes: `yarn run lint`
- [ ] Tests pass: `yarn test`
- [ ] CHANGELOG.md is updated in [Unreleased] section
- [ ] No debugging print statements or commented-out code
- [ ] CRLF line endings are preserved
- [ ] No modern JavaScript or CSS in the framework (see the Style Guide)
- [ ] The bundles in `bin` are rebuilt when the JavaScript or the CSS change

## New Release

To create a new release follow the following steps:

- Make sure that both the tests pass and the code formatting are valid.
- Increment (look at `CHANGELOG.md` for semver changes) the `version` field in `package.json`.
- Move all the `CHANGELOG.md` Unreleased items that have at least one non empty item the into a new section with the new version number and date, and then create new empty sub-sections (Added, Changed and Fixed) for the Unreleased section with a single empty item.
- Create a commit with the following message `version: $VERSION_NUMBER`.
- Push the commit.
- Create a new tag with the value fo the new version number `$VERSION_NUMBER`, pushing it publishes the package to npm (Deploy Workflow).
- Create a new release on the GitHub repo using the Markdown from the corresponding version entry in `CHANGELOG.md` as the description of the release and the version number as the title. Do not include the title of the release (version and date) in the description.

## License

UX Framework is licensed under the [Apache License, Version 2.0](http://www.apache.org/licenses/).
