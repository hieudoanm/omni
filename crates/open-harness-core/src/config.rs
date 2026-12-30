//! Optional harness config file with named profiles.
//!
//! Location: `./harness.json` or `~/.config/harness/config.json`
//! (first found wins; `--config` only selects the MCP server config).
//!
//! ```json
//! {
//!   "profile": "work",
//!   "hooks": {
//!     "postToolUse": [{"match": "*", "command": "./scripts/audit-tool"}]
//!   },
//!   "profiles": {
//!     "work": {
//!       "mcpConfig": "~/work/mcp.json",
//!       "allow": ["tracers__*"],
//!       "deny": ["llm__train"],
//!       "hooks": {
//!         "preToolUse": [{"match": "*", "command": "./scripts/check-tool"}]
//!       },
//!       "env": { "LLM_MODEL": "gpt-4o", "LLM_BASE_URL": "..." }
//!     }
//!   }
//! }
//! ```

use crate::hooks::Hooks;
use anyhow::{Context, Result};
use serde::Deserialize;
use std::path::PathBuf;

#[derive(Debug, Deserialize, Default)]
pub struct HarnessConfig {
    /// Active profile name (overridden by --profile).
    #[serde(default)]
    pub profile: Option<String>,
    /// Lifecycle hooks applied regardless of profile.
    #[serde(default)]
    pub hooks: Hooks,
    #[serde(default)]
    pub profiles: std::collections::HashMap<String, Profile>,
}

/// Settings resolved from the top-level config plus one active profile.
#[derive(Debug, Default)]
pub struct AppliedProfile {
    pub mcp_config: Option<String>,
    pub allow: Vec<String>,
    pub deny: Vec<String>,
    pub hooks: Hooks,
}

#[derive(Debug, Deserialize, Default)]
pub struct Profile {
    /// Path to the MCP servers config for this profile.
    #[serde(rename = "mcpConfig", default)]
    pub mcp_config: Option<String>,
    #[serde(default)]
    pub allow: Vec<String>,
    #[serde(default)]
    pub deny: Vec<String>,
    /// Lifecycle hooks appended to the top-level hooks for this profile.
    #[serde(default)]
    pub hooks: Hooks,
    /// Env vars applied before LLM client construction.
    #[serde(default)]
    pub env: std::collections::HashMap<String, String>,
}

impl HarnessConfig {
    /// Load the first config file found. `apply` then resolves the selected
    /// profile and returns its merged settings. Env vars from the profile are
    /// set process-wide.
    pub fn load(_profile_flag: Option<&str>) -> Result<Option<Self>> {
        let path = [PathBuf::from("harness.json"), home_config()]
            .into_iter()
            .find(|p| p.is_file());
        let Some(path) = path else {
            return Ok(None);
        };
        let text = std::fs::read_to_string(&path)
            .with_context(|| format!("cannot read {}", path.display()))?;
        let cfg: HarnessConfig =
            serde_json::from_str(&text).context("invalid harness config JSON")?;
        Ok(Some(cfg))
    }

    /// Resolve which profile to use: flag > top-level "profile".
    pub fn active_profile<'a>(&'a self, flag: Option<&'a str>) -> Option<&'a str> {
        flag.or(self.profile.as_deref())
    }

    /// Apply a profile: set env vars and return merged settings.
    pub fn apply(&self, name: &str) -> Result<AppliedProfile> {
        let profile = self
            .profiles
            .get(name)
            .with_context(|| format!("unknown profile '{name}'"))?;
        for (k, v) in &profile.env {
            // SAFETY: single-threaded config phase at startup.
            unsafe { std::env::set_var(k, v) };
        }
        let mut hooks = self.hooks.clone();
        hooks.extend(profile.hooks.clone());
        Ok(AppliedProfile {
            mcp_config: profile.mcp_config.clone(),
            allow: profile.allow.clone(),
            deny: profile.deny.clone(),
            hooks,
        })
    }
}

fn home_config() -> PathBuf {
    std::env::var_os("HOME")
        .map(|h| PathBuf::from(h).join(".config/harness/config.json"))
        .unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn cfg() -> HarnessConfig {
        let mut profiles = std::collections::HashMap::new();
        profiles.insert(
            "work".to_string(),
            Profile {
                mcp_config: Some("~/work/mcp.json".into()),
                allow: vec!["tracers__*".into()],
                deny: vec!["llm__train".into()],
                hooks: Hooks::default(),
                env: [("LLM_MODEL".to_string(), "gpt-4o".to_string())]
                    .into_iter()
                    .collect(),
            },
        );
        HarnessConfig {
            profile: Some("work".into()),
            hooks: Hooks::default(),
            profiles,
        }
    }

    #[test]
    fn flag_overrides_top_level_profile() {
        let c = cfg();
        assert_eq!(c.active_profile(Some("work")), Some("work"));
        assert_eq!(c.active_profile(None), Some("work"));
    }

    #[test]
    fn apply_returns_profile_settings() {
        let c = cfg();
        let applied = c.apply("work").unwrap();
        assert_eq!(applied.mcp_config.as_deref(), Some("~/work/mcp.json"));
        assert_eq!(applied.allow, vec!["tracers__*".to_string()]);
        assert_eq!(applied.deny, vec!["llm__train".to_string()]);
        assert_eq!(std::env::var("LLM_MODEL").unwrap(), "gpt-4o");
    }

    #[test]
    fn merges_top_level_and_profile_hooks() {
        let text = r#"{
          "hooks": {
            "preToolUse": [{"match": "*", "command": "./check-all"}]
          },
          "profiles": {
            "work": {
              "hooks": {
                "preToolUse": [{"match": "fs_*", "command": "./check-fs", "timeoutSecs": 3}],
                "postToolUse": [{"matcher": "*", "command": "./audit"}]
              }
            }
          }
        }"#;
        let c: HarnessConfig = serde_json::from_str(text).unwrap();
        let applied = c.apply("work").unwrap();
        assert_eq!(applied.hooks.pre_tool.len(), 2);
        assert_eq!(applied.hooks.post_tool.len(), 1);
        assert_eq!(applied.hooks.pre_tool[1].timeout_secs, 3);
        assert!(!applied.hooks.pre_tool[1].required);
    }

    #[test]
    fn unknown_profile_errors() {
        assert!(cfg().apply("nope").is_err());
    }
}
