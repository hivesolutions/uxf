# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

* Copy field, a read-only value with a button that copies it to the clipboard - [hivesolutions/omni#501](https://github.com/hivesolutions/omni/issues/501)

### Changed

* Titles in the steps of the CI workflows
* Line endings of the files normalized to LF
* Migrated to ESLint 9 with the flat config format
* Node.js versions up to 26 in the continuous integration pipeline
* Releases built on Node.js 26

### Fixed

* Security update of a development dependency
* Focus kept in the field that is already being filled when a page is opened, instead of moved to the first one - [#70](https://github.com/hivesolutions/uxf/issues/70)
* Pages opened while an async link is loading no longer replaced by that link in Firefox - [#69](https://github.com/hivesolutions/uxf/issues/69)
