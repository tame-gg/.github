import CryptoKit
import Foundation

// Sparkle 2.11 generates a base64-encoded 32-byte Ed25519 seed.
let input = FileHandle.standardInput.readDataToEndOfFile()
let seed = Data(base64Encoded: input, options: .ignoreUnknownCharacters)!
let key = try Curve25519.Signing.PrivateKey(rawRepresentation: seed)
print(key.publicKey.rawRepresentation.base64EncodedString())
