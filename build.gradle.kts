plugins {
    kotlin("jvm") version "1.9.22"
    id("org.jetbrains.compose") version "1.6.0"
}

group = "com.primers.vault"
version = "1.0.0"

repositories {
    mavenCentral()
    google()
    maven("https://maven.pkg.jetbrains.space/public/p/compose/dev")
}

dependencies {
    implementation(compose.desktop.currentOs)
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.7.3")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-swing:1.7.3")
}

compose.desktop {
    application {
        mainClass = "com.primers.vault.MainKt"
        nativeDistributions {
            targetFormats(org.jetbrains.compose.desktop.application.dsl.TargetFormat.Exe)
            packageName = "PrimersVault"
            packageVersion = "1.0.0"
            description = "Heavy Industry Secure Vault"
            copyright = "Copyright 2024 Primers Vault"
            vendor = "Primers Vault Inc."
            
            windows {
                menu = true
                upgradeUuid = "9C441718-E732-4C1F-8919-867168019D20"
            }
        }
    }
}
