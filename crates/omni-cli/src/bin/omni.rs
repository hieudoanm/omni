mod figlet;

fn main() {
    eprintln!("{}", figlet::self_banner());
    let matches = match omni_core::cli::command().try_get_matches() {
        Ok(m) => m,
        Err(e) => e.exit(),
    };
    let result = omni_core::cli::dispatch(&matches);
    match result {
        Ok(()) => {}
        Err(e) => {
            eprintln!("Error: {e:#}");
            std::process::exit(1);
        }
    }
}
