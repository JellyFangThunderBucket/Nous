import SafariServices

// Safari's native extension entry point. Nous needs no native messaging,
// shared app group, background process, or access to the containing app.
final class SafariWebExtensionHandler: NSObject, NSExtensionRequestHandling {
    func beginRequest(with context: NSExtensionContext) {
        context.completeRequest(returningItems: [], completionHandler: nil)
    }
}
