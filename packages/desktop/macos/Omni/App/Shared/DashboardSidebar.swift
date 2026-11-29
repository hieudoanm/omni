import OmniCore

/// The window sidebar's contents for a search query.
///
/// Filtering keeps the groups and their order — an empty group disappears
/// rather than showing an empty header — so the window navigates the same way
/// whether or not a search is active.
struct DashboardSidebar {
    let monitor: [DashboardRoute]

    var isEmpty: Bool {
        monitor.isEmpty
    }

    init(query: String) {
        let needle = query.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        monitor = DashboardRoute.monitoringRoutes.filter { $0.matches(needle) }
    }
}
