# Primers Vault (Heavy Edition)

## Overview
Primers Vault has been rebuilt as a native **Kotlin** application using **Compose for Desktop** for the UI and **Java Cryptography Architecture (JCA)** for the security core. This eliminates the dependency on Electron/JavaScript, offering a harder, more secure runtime environment.

## key Features
- **Native Implementation**: Zero JavaScript. 100% JVM Bytecode.
- **Heavy Security**: AES-256-GCM authenticated encryption.
- **Glassmorphism UI**: Built with Jetpack Compose.
- **Stealth Mode**: Native window handling.

## Build Instructions
Prerequisites: **JDK 17+** and **Gradle**.

1. **Build the Application**:
   ```powershell
   gradle createDistributable
   ```

2. **Run Locally**:
   ```powershell
   gradle run
   ```

3. **Output**:
   The native executable will be generated in `build/compose/binaries/main/app/PrimersVault.exe`.

## Project Structure
- `src/main/kotlin`: Application source code.
- `src/main/resources`: Assets and icons.
- `build.gradle.kts`: Build configuration.
