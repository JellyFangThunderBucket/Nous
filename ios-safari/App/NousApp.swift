import SwiftUI

@main
struct NousApp: App {
    var body: some Scene {
        WindowGroup { SetupView() }
    }
}

private struct SetupView: View {
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                Image("NousLogo")
                    .resizable().scaledToFit().frame(width: 64, height: 64)
                    .accessibilityHidden(true)
                Text("Nous for Safari").font(.largeTitle.bold())
                Text("Follow the thread.").foregroundStyle(.secondary)
                Text("Enable the extension once, then open Nous on the page you want to inspect.")
                instruction("1", "Enable Nous", "Open Settings → Apps → Safari → Extensions → Nous and turn it on. On iOS 17 and earlier, start at Settings → Safari.")
                instruction("2", "Allow this webpage", "In Safari, open the page menu and choose Manage Extensions if needed. Allow Nous on the website you want to inspect.")
                instruction("3", "Tap Nous in Safari", "Choose Nous beside your other Safari extensions. Its inspector opens on the active webpage. Tap Nous again to close it.")
                Divider()
                Text("Elements · Content · Extract · Peek · Sources · Reveal")
                    .font(.footnote.weight(.semibold))
                Text("Standard mode keeps discovery and preset extraction simple. Turn on Developer mode in Nous for all tools. Rules, captures, collections, exports and themes use the same local inspector engine. This app contains the extension; it does not browse or collect webpages itself.")
                    .font(.footnote).foregroundStyle(.secondary)
                Text("Website access stays under Safari’s control. Protected Safari pages and inaccessible frames remain unavailable.")
                    .font(.footnote).foregroundStyle(.secondary)
            }
            .padding(24).frame(maxWidth: 620, alignment: .leading)
            .frame(maxWidth: .infinity)
        }
    }

    private func instruction(_ number: String, _ title: String, _ text: String) -> some View {
        HStack(alignment: .top, spacing: 12) {
            Text(number).font(.headline).frame(width: 26, height: 26)
                .background(Color.mint.opacity(0.2), in: Circle())
            VStack(alignment: .leading, spacing: 5) {
                Text(title).font(.headline)
                Text(text).font(.subheadline).foregroundStyle(.secondary)
            }
        }
    }
}
