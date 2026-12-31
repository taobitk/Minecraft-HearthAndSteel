---
name: java-breakpoint-debug
description: Attach a live JDWP debugger (mcp-jdwp-java MCP or JDK jdb/jstack on Windows PowerShell) to a running Minecraft Forge JVM or Gradle run task. Use for breakpoints, conditional breakpoints, non-blocking logpoints, stack inspection, and diagnosing subtle runtime/AI/Mixin bugs when logs are insufficient.
---

# Live JVM Debugging for Minecraft (Windows / PowerShell)

Use this skill when logs alone cannot explain a runtime bug in `combat_ai_mod`, `hearth_tweaks_mod`, or a Forge headless/client JVM and you need to inspect real state while the game runs.

## 0. Real-Time Tick Loop Rules (Read First)
Minecraft runs a live tick loop — pausing the JVM has side effects:
1. **Server watchdog kills paused servers**: Dedicated server `max-tick-time` defaults to `60000` ms. Set `max-tick-time=-1` in the **isolated test instance's** `server.properties` before pausing at breakpoints.
2. **External clients time out** while suspended — that is expected, not a new bug.
3. **Prefer non-blocking observation first**:
   - `jstack <pid>` (no agent required) — best for hangs/deadlocks (e.g., chunk-loading stalls).
   - **Logpoints** (`jdwp_set_logpoint`) — record values without pausing ticks.
   - **Single-thread breakpoints** (`suspendPolicy: "thread"`) — pause only the server or target thread.
   - Full-VM suspend — last resort only.
4. **Never attach to the user's live `newGame` save** for destructive debugging; use an isolated E2E copy.

## 1. Launching the JVM with JDWP (Windows PowerShell)
JDWP **cannot** be attached after JVM startup; pass the agent at launch (always bind to loopback `127.0.0.1`):

| Target | Command / Flag |
| --- | --- |
| Direct `java` launch (headless Forge / isolated Prism) | `-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=127.0.0.1:5005` |
| Gradle task (`runServer`, `runClient`, `test`) | `.\gradlew.bat <task> --debug-jvm --no-daemon` (`suspend=y`, port `5005`) |
| Multiple concurrent JVMs | Use `address=127.0.0.1:0` and read `Listening for transport dt_socket at address: <N>` from each log |

- **Project note**: `combat_ai_mod` and `hearth_tweaks_mod` do **not** define `minecraft.runs {}` in `build.gradle` (only `shield_mod_project` does). For those mods, pass `-agentlib:jdwp=...` directly to the isolated headless Forge or Prism Java launch command.
- **Never use `JAVA_TOOL_OPTIONS`** for JDWP — Gradle daemons grab the same port and fail or block child JVMs.
- **Identify the exact Minecraft Java PID** on Windows PowerShell:
  ```powershell
  Get-CimInstance Win32_Process -Filter "Name='java.exe' OR Name='javaw.exe'" |
    Select-Object ProcessId, CommandLine | Format-List
  ```

## 2. Quick Thread Dump (Zero Setup)
For hangs, freezes, or suspected deadlocks:
```powershell
$jstack = "C:\Users\8hung\AppData\Roaming\PrismLauncher\java\java-runtime-gamma\bin\jstack.exe"
& $jstack <PID> > "$env:TEMP\mc_threads.txt"
```

## 3. Native `jdb` Fallback (Windows PowerShell, No MCP Needed)
Using Java 17's built-in `jdb.exe` (`PrismLauncher\java\java-runtime-gamma` includes `java`, `javac`, `jdb`, `jstack`, `jps`):
```powershell
$jdb = "C:\Users\8hung\AppData\Roaming\PrismLauncher\java\java-runtime-gamma\bin\jdb.exe"
& $jdb -connect "com.sun.jdi.SocketAttach:hostname=127.0.0.1,port=5005" -sourcepath "D:\project\minecraftCustomMod\combat_ai_mod\src\main\java"
```

> **Windows warning:** **Never** use `jdb -attach 127.0.0.1:5005` on Windows. It defaults to `dt_shmem` (`SharedMemoryAttachingConnector`), fails with `java.io.IOException: shmemBase_attach failed`, and **still exits with code `0`**. Always verify actual output (`Initializing jdb ...`, breakpoint hit, locals, and post-resume tick marker) instead of relying on exit code alone.

Common `jdb` commands:
| Action | `jdb` Command |
| --- | --- |
| Break at method / line | `stop in pkg.Class.method(int)` / `stop at pkg.Class:123` |
| Continue | `cont` |
| Stack / locals / inspect | `where` / `locals` / `print expr` / `dump obj` |
| Step over / into / out | `next` / `step` / `step up` |
| Watch field write / read | `watch pkg.Class.field` / `watch access pkg.Class.field` |
| List methods (verify Mixin handler names) | `methods pkg.Class` |
| List threads / switch | `threads` / `thread <id>` |
| Clean detach sequence | `clear <target>` -> `cont` -> `quit` (or `exit`) |

*Note*: `jdb` lacks conditional breakpoints and pauses the whole VM on hit.

## 4. Optional `mcp-jdwp-java` MCP Server
For conditional breakpoints, non-blocking logpoints, and expression evaluation via MCP ([FgForrest/mcp-jdwp-java](https://github.com/FgForrest/mcp-jdwp-java) v2.10.1):
- The MCP server itself requires **JDK 21** and `--add-modules jdk.jdi,jdk.attach` (target MC 1.20.1 JVM stays on Java 17). PrismLauncher already ships OpenJDK `21.0.7 LTS` at `C:\Users\8hung\AppData\Roaming\PrismLauncher\java\java-runtime-delta\bin\java.exe`.
- Configure host/port via **`-DJVM_JDWP_HOST=127.0.0.1 -DJVM_JDWP_PORT=5005`** JVM system properties (not env vars).
- Always use an absolute path to `-jar <abs-path>\mcp-jdwp-java-2.10.1.jar`.
- Set `MCP_TIMEOUT=30000` and `MCP_TOOL_TIMEOUT=120000` so expression compilation does not falsely time out.

Standard MCP sequence:
1. `jdwp_wait_for_attach {host:"127.0.0.1", port:5005, timeoutMs:60000}`
2. Prefer `jdwp_set_logpoint {className, lineNumber, expression, condition?}` -> collect with `jdwp_get_events {count:50}`
3. If pausing is required: `jdwp_set_breakpoint {..., condition, suspendPolicy:"thread"}` -> `jdwp_resume_until_event` -> `jdwp_get_breakpoint_context` / `jdwp_evaluate_expression`
4. Always clean up: `jdwp_clear {types:"all"}` -> `jdwp_resume {}` (or `jdwp_disconnect {}`).

## 5. Evidence Checklist
- Report thread name, top 2 stack frames, **raw** local/field values, and a post-resume tick/completion marker before conclusions.
- For conditional breakpoints, verify no `CONDITION_ERROR` occurred before citing a hit as evidence.
- Never leave active breakpoints behind when handing off a running process.
