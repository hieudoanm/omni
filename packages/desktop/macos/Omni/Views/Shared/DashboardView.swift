import OmniCore
import SwiftUI

/// The app's only window. It hosts the monitoring sections behind one sidebar.
///
/// Unlike the menu-bar panel it is not a tab strip: the sidebar navigates, and
/// each section spreads its sub-sections into cards so the extra width is used.
struct DashboardView: View {
    static let windowID = "dashboard"
    static let windowTitle = "Omni"

    let models: AppViewModels
    @ObservedObject private var router: DashboardRouter

    /// The sidebar search: narrows the sections.
    @State private var searchQuery = ""

    @Environment(\.openWindow) private var openWindow

    init(models: AppViewModels) {
        self.models = models
        router = models.router
    }

    var body: some View {
        NavigationSplitView {
            sidebar(contents)
        } detail: {
            detail
        }
        .navigationSplitViewStyle(.balanced)
        .frame(
            minWidth: SurfaceLayout.windowMinWidth,
            minHeight: SurfaceLayout.windowMinHeight
        )
        .background(WindowIdentifierTag(identifier: SurfaceVisibilityMonitor.dashboardWindowIdentifier))
        .toolbar { toolbar }
        .onAppear {
            models.register(openWindow: openWindow)
            models.memory.refresh()
        }
        .onDisappear {
            WindowPresenter.restoreMenuBarOnlyMode()
        }
    }

    private func sidebar(_ contents: DashboardSidebar) -> some View {
        VStack(spacing: 0) {
            SearchField(prompt: "Find a section", text: $searchQuery)
                .padding(.horizontal, Spacing.md)
                .padding(.bottom, Spacing.sm)

            List(selection: $router.route) {
                if contents.isEmpty {
                    Text("No matches for \u{201C}\(searchQuery.trimmingCharacters(in: .whitespaces))\u{201D}")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }

                Section("Monitor") {
                    ForEach(contents.monitor, id: \.self) { route in
                        Label(route.title, systemImage: route.systemImage)
                            .tag(route)
                    }
                }
            }
            .listStyle(.sidebar)
        }
        .navigationSplitViewColumnWidth(
            min: SurfaceMetrics.sidebarMinWidth,
            ideal: SurfaceLayout.sidebarWidth,
            max: SurfaceMetrics.sidebarMaxWidth
        )
    }

    /// What the sidebar shows for the current query.
    private var contents: DashboardSidebar {
        DashboardSidebar(query: searchQuery)
    }

    private var detail: some View {
        content
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
            .navigationTitle(router.route.title)
            .navigationSubtitle("Live")
    }

    @ToolbarContentBuilder
    private var toolbar: some ToolbarContent {
        ToolbarItem(placement: .primaryAction) {
            Button(action: models.refreshAll) {
                Image(systemName: "arrow.clockwise")
            }
            .help("Refresh All (⌘R)")
        }
        ToolbarItem {
            Button {
                WindowPresenter.present(openWindow, id: SettingsView.windowID)
            } label: {
                Image(systemName: "gear")
            }
            .help("Settings (⌘,)")
        }
    }

    @ViewBuilder
    private var content: some View {
        switch router.route {
        case let .monitor(section):
            monitorContent(section)
        }
    }

    /// The window uses `.window` layout everywhere: no segmented pickers, and
    /// each section's sub-sections laid out as cards.
    @ViewBuilder
    private func monitorContent(_ section: SurfaceSection) -> some View {
        switch section {
        case .resources:
            ResourcesView(memoryViewModel: models.memory, layout: .window)
        case .workspaces:
            WorkspacesView(viewModel: models.workspaces, layout: .window)
        }
    }
}
