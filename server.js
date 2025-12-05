import express from "express";
import axios from "axios";
import qs from "qs";
import dotenv from "dotenv";

dotenv.config();
const app = express();

// In-memory "database" (puoi sostituire con MongoDB/MySQL)
const usersDB = [];

app.get("/", (req, res) => {
  res.send(`<a href="https://discord.com/oauth2/authorize?client_id=${process.env.CLIENT_ID}&redirect_uri=${encodeURIComponent(process.env.REDIRECT_URI)}&response_type=code&scope=identify%20email">Login with Discord</a>`);
});

app.get("/callback", async (req, res) => {
  const code = req.query.code;
  if (!code) return res.send("No code provided");

  try {
    // 1️⃣ Scambiare il code per access token
    const tokenRes = await axios.post(
      "https://discord.com/api/oauth2/token",
      qs.stringify({
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,
        grant_type: "authorization_code",
        code: code,
        redirect_uri: process.env.REDIRECT_URI,
        scope: "identify email"
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const access_token = tokenRes.data.access_token;

    // 2️⃣ Richiedere dati utente
    const userRes = await axios.get("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${access_token}` }
    });

    const user = userRes.data;

    // 3️⃣ Salvare email e banner sul "database"
    usersDB.push({
      id: user.id,
      email: user.email,
      banner: user.banner
    });

    // 4️⃣ Inviare solo dati pubblici al webhook del bot
    await axios.post(process.env.WEBHOOK_URL, {
      embeds: [
        {
          title: "New Discord Login",
          fields: [
            { name: "Username", value: `${user.username}#${user.discriminator}`, inline: true },
            { name: "ID", value: user.id, inline: true }
          ],
          thumbnail: { url: `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png` }
        }
      ]
    });

    res.send("Login successful! Your public info was sent to the bot.");
  } catch (err) {
    console.error(err);
    res.send("Error during OAuth2 login.");
  }
});

app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));
