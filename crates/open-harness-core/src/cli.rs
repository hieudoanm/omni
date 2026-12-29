use clap::{CommandFactory, FromArgMatches, Parser, Subcommand};

use crate::casino;
use crate::games;
use crate::telegram;
use crate::version;

#[derive(Parser)]
#[command(
    name = "harness",
    about = "Hieu Doan's personal CLI toolbox",
    long_about = "A collection of CLI utilities covering casino and terminal games, and Telegram bot tools.",
    after_long_help = "Examples:\n  harness casino blackjack\n  harness telegram bot get-me\n  harness version"
)]
pub struct Cli {
    #[command(subcommand)]
    pub command: Command,
}

#[derive(Subcommand)]
pub enum Command {
    /// Print the application version
    Version(version::Args),
    /// Casino games: blackjack, poker odds, and more
    Casino(casino::CasinoArgs),
    /// Play games in the terminal
    Games(games::GamesArgs),
    /// Telegram bot and message tools
    Telegram(telegram::TelegramArgs),
}

pub fn dispatch(matches: &clap::ArgMatches) -> anyhow::Result<()> {
    let cli = Cli::from_arg_matches(matches)?;
    match cli.command {
        Command::Version(args) => version::run(&args),
        Command::Casino(args) => casino::run(&args),
        Command::Games(args) => games::run(&args),
        Command::Telegram(args) => telegram::run(&args),
    }
}

pub fn command() -> clap::Command {
    Cli::command()
}
