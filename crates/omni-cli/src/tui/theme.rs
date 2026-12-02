//! Colour palette approximating the Go CLI's Lipgloss/ANSI-256 theme.

use ratatui::style::{Color, Modifier, Style};

fn ansi(v: u8) -> Color {
    Color::Indexed(v)
}

/// Casino screen titles (Go used ANSI 212).
pub fn screen_title() -> Style {
    Style::default().fg(ansi(212)).add_modifier(Modifier::BOLD)
}

/// Bold amber values (balances, bets, highlights).
pub fn gold() -> Style {
    Style::default().fg(ansi(220)).add_modifier(Modifier::BOLD)
}

/// Win / success text and labels.
pub fn success() -> Style {
    Style::default().fg(ansi(42))
}

/// Loss / error text and labels.
pub fn error() -> Style {
    Style::default().fg(ansi(196))
}

/// Informational cyan (hints, keys, secondary values).
pub fn info() -> Style {
    Style::default().fg(ansi(51))
}

/// Tool-call labels.
pub fn amber() -> Style {
    Style::default().fg(ansi(214))
}

/// Result / message body text.
pub fn message() -> Style {
    Style::default().fg(ansi(227))
}

/// Dim / muted text.
pub fn dim() -> Style {
    Style::default().fg(ansi(240))
}
