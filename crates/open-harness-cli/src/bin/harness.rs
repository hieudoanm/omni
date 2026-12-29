fn main() {
    eprintln!("{}", open_harness_cli::figlet::self_banner());
    let matches = match open_harness_core::cli::command().try_get_matches() {
        Ok(m) => m,
        Err(e) => e.exit(),
    };
    let result = open_harness_core::cli::dispatch(&matches);
    match result {
        Ok(()) => {}
        Err(e) => {
            eprintln!("Error: {e:#}");
            std::process::exit(1);
        }
    }
}
