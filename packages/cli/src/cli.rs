use clap::{CommandFactory, FromArgMatches, Parser, Subcommand};

use crate::better;
use crate::casino;
use crate::chess;
use crate::colors;
use crate::completion;
use crate::games;
use crate::gemini;
use crate::history_cmd;
use crate::mcp;
use crate::openapi;
use crate::openrouter;
use crate::telegram;
use crate::version;
use crate::write;

#[derive(Parser)]
#[command(
    name = "omni",
    about = "Hieu Doan's personal CLI toolbox",
    long_about = "A collection of CLI utilities covering games, AI assistants, GitHub, and more.",
    after_long_help = "Examples:\n  omni casino blackjack\n  omni chess play\n  omni version"
)]
pub struct Cli {
    #[command(subcommand)]
    pub command: Command,
}

#[derive(Subcommand)]
pub enum Command {
    /// Command execution history
    History(history_cmd::HistoryArgs),
    /// Generate shell completion scripts
    Completion(completion::Args),
    /// Print the application version
    Version(version::Args),
    /// MCP server exposing CLI tools to AI agents
    Mcp(mcp::McpArgs),
    /// OpenAPI related tools
    Openapi(openapi::OpenapiArgs),
    /// AI-powered text tools using OpenRouter
    Write(write::WriteArgs),
    /// Better replacements for common Unix commands
    Better(better::BetterArgs),
    /// Color conversion and palette generation tools
    Colors(colors::ColorsArgs),
    /// Casino games: blackjack, poker odds, and more
    Casino(casino::CasinoArgs),
    /// Interact with OpenRouter AI models and services
    Openrouter(openrouter::OpenrouterArgs),
    /// Play games in the terminal
    Games(games::GamesArgs),
    /// Chess tools: Elo, Chess960, FEN/PGN, Lichess and Chess.com
    Chess(chess::ChessArgs),
    /// Telegram bot and message tools
    Telegram(telegram::TelegramArgs),
    /// Interact with Google Gemini AI models
    Gemini(gemini::GeminiArgs),
}

pub fn dispatch(matches: &clap::ArgMatches) -> anyhow::Result<()> {
    let cli = Cli::from_arg_matches(matches)?;
    match cli.command {
        Command::History(args) => history_cmd::run(&args),
        Command::Completion(args) => completion::run(&args),
        Command::Version(args) => version::run(&args),
        Command::Mcp(args) => mcp::run(&args),
        Command::Openapi(args) => openapi::run(&args),
        Command::Write(args) => write::run(&args),
        Command::Better(args) => better::run(&args),
        Command::Colors(args) => colors::run(&args),
        Command::Casino(args) => casino::run(&args),
        Command::Openrouter(args) => openrouter::run(&args),
        Command::Games(args) => games::run(&args),
        Command::Chess(args) => chess::run(&args),
        Command::Telegram(args) => telegram::run(&args),
        Command::Gemini(args) => gemini::run(&args),
    }
}

pub fn command() -> clap::Command {
    Cli::command()
}
