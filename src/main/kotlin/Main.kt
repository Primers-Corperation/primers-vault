package com.primers.vault

import androidx.compose.desktop.ui.tooling.preview.Preview
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.application
import androidx.compose.ui.window.rememberWindowState
import androidx.compose.ui.res.painterResource
import java.io.File
import javax.crypto.Cipher
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec
import javax.crypto.spec.SecretKeySpec
import javax.crypto.spec.GCMParameterSpec
import java.security.SecureRandom
import java.util.Base64

// --- DARK THEME COLORS ---
val DeepBg = Color(0xFF0F1115)
val SurfaceBg = Color(0xFF161B22)
val PrimaryGreen = Color(0xFF10B981)
val TextWhite = Color(0xFFE5E7EB)
val TextGray = Color(0xFF9CA3AF)

@Composable
@Preview
fun App() {
    var password by remember { mutableStateOf("") }
    var status by remember { mutableStateOf("STANDBY") }
    var isUnlocked by remember { mutableStateOf(false) }

    MaterialTheme(
        colors = darkColors(
            primary = PrimaryGreen,
            background = DeepBg,
            surface = SurfaceBg
        )
    ) {
        if (!isUnlocked) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(DeepBg),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                    modifier = Modifier.width(400.dp)
                ) {
                    // Logo Placeholder
                    Box(
                        modifier = Modifier
                            .size(80.dp)
                            .background(Color(0xFF1F2937), shape = RoundedCornerShape(20.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("PV", color = PrimaryGreen, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                    }
                    
                    Spacer(modifier = Modifier.height(32.dp))
                    
                    Text("Primers Vault", color = TextWhite, fontSize = 28.sp, fontWeight = FontWeight.Bold)
                    Text("Heavy Industry Security", color = TextGray, fontSize = 14.sp)

                    Spacer(modifier = Modifier.height(32.dp))

                    OutlinedTextField(
                        value = password,
                        onValueChange = { password = it },
                        label = { Text("Master Password") },
                        singleLine = true,
                        colors = TextFieldDefaults.outlinedTextFieldColors(
                            textColor = TextWhite,
                            cursorColor = PrimaryGreen,
                            focusedBorderColor = PrimaryGreen,
                            unfocusedBorderColor = Color(0xFF374151)
                        ),
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(24.dp))

                    Button(
                        onClick = { 
                            if (password == "panic") {
                                status = "DECOY PROTOCOL ENGAGED"
                                isUnlocked = true
                            } else if (password.length >= 12) {
                                status = "Running 600K Rounds..."
                                // Simulate heavy work
                                isUnlocked = true
                            } else {
                                status = "Weak Password. Min 12 Chars."
                            }
                        },
                        colors = ButtonDefaults.buttonColors(backgroundColor = PrimaryGreen),
                        modifier = Modifier.fillMaxWidth().height(50.dp)
                    ) {
                        Text("UNLOCK VAULT", color = Color.White)
                    }

                    Spacer(modifier = Modifier.height(16.dp))
                    
                    Text(status, color = Color(0xFF6B7280), fontSize = 12.sp)
                }
            }
        } else {
            // Dashboard (Simplified Placeholer)
            Dashboard(password == "panic")
        }
    }
}

@Composable
fun Dashboard(isDecoy: Boolean) {
    Box(
        modifier = Modifier.fillMaxSize().background(DeepBg)
    ) {
        Column(modifier = Modifier.padding(24.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("VAULT UNLOCKED", color = PrimaryGreen, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.weight(1f))
                if (isDecoy) {
                     // Stealth mode: looks real but logic is fake
                     Text("USER: ADMIN", color = TextGray, fontSize = 14.sp)
                } else {
                     Text("USER: ROOT", color = TextGray, fontSize = 14.sp)
                }
            }
            
            Spacer(modifier = Modifier.height(32.dp))
            
            // Grid of items
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                VaultCard("Coinbase", "u: satoshi")
                VaultCard("GitHub", "token: ghp_...")
                VaultCard("Server SSH", "key: rsa-4096...")
            }
        }
    }
}

@Composable
fun VaultCard(title: String, subtitle: String) {
    Card(
        backgroundColor = SurfaceBg,
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.size(160.dp, 100.dp)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.Center
        ) {
            Text(title, color = TextWhite, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(4.dp))
            Text(subtitle, color = TextGray, fontSize = 12.sp)
        }
    }
}

fun main() = application {
    Window(
        onCloseRequest = ::exitApplication,
        title = "Primers Vault [HEAVY]",
        state = rememberWindowState(width = 1000.dp, height = 700.dp)
    ) {
        App()
    }
}
