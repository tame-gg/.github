# macOS update publishing

Pin this action by commit in the app's release workflow. Run on macOS with read-only contents access after publishing a stable GitHub release. The action downloads only that release's Mac archives, checks bundle identity, version, signatures and architecture, then uses Sparkle 2.11.1 to sign one feed per channel. Flavor also needs the protocol major from latest.json. Legacy feeds remain independent.

The repository supplies GH_TOKEN, RELEASE_TAG, SPARKLE_PRIVATE_KEY (a base64 Sparkle seed), SPARKLE_CDN_HOST, SPARKLE_KNOWN_HOSTS and SPARKLE_CDN_KEY. Each SSH key is restricted to writing one app's directory via rrsync. The corresponding signing key is in the release Mac's login Keychain under the account gg.tame.<CDN directory>.

Downloads live under each channel in a version and SHA-256 directory. The latest directory holds the convenient direct download. The appcast is uploaded last, after fetching and comparing the archives over HTTPS. A failed publish can be retried from the app's Sparkle workflow. Do not regenerate a key for an existing app. Increment CFBundleVersion on every release and keep previously published archives available.
