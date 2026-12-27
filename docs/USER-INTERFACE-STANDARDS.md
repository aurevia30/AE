# Aurevia User Interface Standards

These standards apply to every public, authenticated, administrative, and mobile experience.

## Communication and notices

- Do not add promotional, repetitive, decorative, or otherwise unnecessary user-facing notices, banners, disclaimers, or informational panels.
- Keep policy explanations, disclosures, risk statements, and account-mode descriptions in the centralized Policy/Legal experience. Link to the relevant document when needed; do not repeat its text across product pages.
- Preserve essential contextual feedback: authentication and authorization failures, field validation, transaction confirmations, and genuine operational, financial, or security failures. Show it beside the action or data it affects; never suppress a real failure to reduce visual clutter.
- Notices that represent durable administrative content must use the existing managed-notice and policy workflows rather than new hard-coded banners.

## Product consistency

- Reuse existing application components, tokens, layout conventions, authentication, and server-authoritative data flows.
- Keep layouts readable and functional from narrow mobile screens through desktop widths, including safe-area insets and keyboard interaction.
- Give asynchronous views a bounded loading state followed by content, an actionable empty state, or a contextual error state.
- A visual control must perform its labeled action; do not introduce decorative controls that imply unsupported functionality.

These requirements apply to new and existing work. A feature must not add unnecessary display notices as a side effect of its implementation.
