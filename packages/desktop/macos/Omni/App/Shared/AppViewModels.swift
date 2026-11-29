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

    func refreshAll() {
        memory.refresh()
        workspaces.refresh()
    }

    private func present(id: String) {
        guard let openWindowAction else { return }
        WindowPresenter.present(openWindowAction, id: id)
    }
}
