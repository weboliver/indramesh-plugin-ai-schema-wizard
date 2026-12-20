# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2026-12-17

### Changed

- The committed browser bundle is rebuilt with the current build toolchain (Vite 8.4.4, React 19.3.1); there is no functional change.

## [1.0.0] - 2026-11-01

The initial public release of the AI Schema Wizard plugin.

### Added

- Generate a complete schema-tree draft from one free-text description, inside the Core schema wizard.
- Review and adjust the draft in the Core-owned review step; the plugin never writes a schema, never selects a Source and never owns the final name.
- Use any configured LLM provider through Core's provider-neutral LLM facade.

**Compatibility:** plugin version 1.0.0 requires IndraMesh Core 1.0.0.
It declares `api_version` 1.0.0.
