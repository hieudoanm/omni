import OmniCore

/// What the dashboard window's sidebar can select.
///
/// The window hosts the monitoring sections behind one sidebar.
enum DashboardRoute: Hashable {
    case monitor(SurfaceSection)

    static let `default`: DashboardRoute = .monitor(.resources)

    var title: String {
        switch self {
        case let .monitor(section): return section.title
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
        }
    }

    static var monitoringRoutes: [DashboardRoute] {
        SurfaceSection.allCases.map(DashboardRoute.monitor)
    }
}
