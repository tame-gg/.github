# Build runners

Use the Coolify runner labels in the first commit of a new build workflow to route the first run. The Go and Rust templates are available from Actions → New workflow. They build binaries without publishing a release. The Go example assumes a pure Go project without cgo.

| Target | runs-on | Toolchain |
| --- | --- | --- |
| Linux x64 and portable builds | `[self-hosted, linux, beast]` | Linux tools |
| Windows x64 cross-builds | `[self-hosted, linux, beast]` | MinGW-w64, NSIS, Rust GNU target or a project cross-compiler |
| macOS and Apple SDK builds | `[self-hosted, macOS, ARM64, m1-pro]` | Xcode on armbeast |

For a workflow that also accepts pull requests, keep them on disposable hosted runners. This example sends a trusted Linux build to Beast.

```yaml
runs-on: ${{ contains(fromJSON('["push","workflow_dispatch","schedule","release"]'), github.event_name) && fromJSON('["self-hosted","linux","beast"]') || 'ubuntu-latest' }}
```

The routing service checks changed default-branch workflows every five minutes. It updates recognized build selectors in a separate commit with `[skip ci]` after linting. GitHub may queue a run before this check. Existing native Windows requirements, ARM Linux, custom runner expressions and protected branches can require manual migration. Windows cross-build jobs run on Linux. Use the target platform for packaging decisions because `runner.os` describes the build machine.

Keep native drivers, elevated networking tests, and pull requests on disposable hosts. Never run untrusted code or pull request checkouts with self-hosted labels. A repository without a build workflow needs a project-specific build command.

Use [Verify Coolify builders](https://github.com/tame-gg/.github/actions/workflows/verify-builders.yml) to test all three targets without deploying.
