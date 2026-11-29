import OmniCore
import SwiftUI

/// Every view model the app owns, built once and shared by both surfaces —
/// the menu-bar panel and the dashboard window — so the two always show the
/// same live data and the same settings.
@MainActor
final class AppViewModels {
    static let shared = AppViewModels()

    let memory: MemoryViewModel
    let workspaces: WorkspacesViewModel
    let homebrew: HomebrewViewModel

    /// Lets App-menu commands, which live outside any view, open window scenes.
    /// Registered by whichever surface is on screen.
    private var openWindowAction: OpenWindowAction?

    /// Sidebar selection of the single dashboard window, shared with the menu-bar
    /// panel so it can send the user to a specific destination.
    let router = DashboardRouter()

    private init() {
        let settings = SettingsStore()
        memory = MemoryViewModel(settingsStore: settings)
        workspaces = WorkspacesViewModel()
        homebrew = HomebrewViewModel()
    }

    func register(openWindow: OpenWindowAction) {
        openWindowAction = openWindow
    }

    func openDashboard() {
        present(id: DashboardView.windowID)
    }

    func openSettings() {
        present(id: SettingsView.windowID)
    }

    /// The Applications Manager is a destination inside the dashboard window, not
    /// a window of its own, so opening it means selecting its route first.
    func openApplications() {
        router.show(.applicationsManager)
        present(id: DashboardView.windowID)
    }

    func refreshAll() {
        memory.refresh()
        workspaces.refresh()
    }

    private func present(id: String) {
        guard let openWindowAction else { return }
        WindowPresenter.present(openWindowAction, id: id)
    }
}
