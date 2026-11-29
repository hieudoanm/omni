import Foundation

/// A monitoring section of Omni, shown as a tab in the menu-bar panel and as a
/// row in the dashboard window's sidebar.
///
/// The panel persists its selection (`Omni.selectedSection`); the window keeps
/// its own `DashboardRoute`, so the two surfaces navigate independently.
public enum SurfaceSection: String, CaseIterable, Codable, Sendable, Hashable {
    case resources
    case workspaces

    /// `UserDefaults` key backing `@AppStorage`.
    public static let storageKey = "Omni.selectedSection"

    public static let `default`: SurfaceSection = .resources

    public var title: String {
        switch self {
        case .resources: return "Resources"
        case .workspaces: return "Workspaces"
        }
    }

    public var systemImage: String {
        switch self {
        case .resources: return "gauge.with.dots.needle.50percent"
        case .workspaces: return "square.grid.2x2"
        }
    }
}
