import OmniCore

/// What the dashboard window's sidebar can select.
///
/// The window is not a mirror of the menu-bar panel: the Applications Manager
/// lives here as a destination, so one sidebar navigates both groups.
enum DashboardRoute: Hashable {
    case monitor(SurfaceSection)
    case applications(HomebrewViewModel.Section)
    /// An installed app named by the sidebar search. Transient: it never appears
    /// in the sidebar's own group lists, only as a hit while a query is active.
    case app(name: String)

    static let `default`: DashboardRoute = .monitor(.resources)

    /// The Applications Manager entry point: installed applications.
    static let applicationsManager: DashboardRoute = .applications(.apps)

    var title: String {
        switch self {
        case let .monitor(section): return section.title
        case let .applications(section): return section.title
        case let .app(name): return name
        }
    }

    /// Matches the sidebar's search. An empty query matches everything, so the
    /// unfiltered sidebar is just the empty-query result.
    func matches(_ query: String) -> Bool {
        let needle = query.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard !needle.isEmpty else { return true }
        return title.lowercased().contains(needle)
    }

    var systemImage: String {
        switch self {
        case let .monitor(section): return section.systemImage
        case let .applications(section): return section.systemImage
        case .app: return "macwindow"
        }
    }

    static var monitoringRoutes: [DashboardRoute] {
        SurfaceSection.allCases.map(DashboardRoute.monitor)
    }

    /// Applications first, then the Homebrew formula groups — the order the
    /// standalone Applications Manager window used.
    static var applicationRoutes: [(group: HomebrewViewModel.Section.Group, routes: [DashboardRoute])] {
        [
            (.applications, [.applications(.apps)]),
            (.homebrew, [
                .applications(.discover),
                .applications(.installed),
                .applications(.updates),
                .applications(.services),
            ]),
        ]
    }
}
