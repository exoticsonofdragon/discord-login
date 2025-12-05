import express from "express";
import axios from "axios";
import qs from "qs";
import dotenv from "dotenv";

dotenv.config();
const app = express();

// "Database" temporaneo (sostituire con DB vero)
const usersDB = [];

app.get("/callback", async (req, res) => {
  const code = req.query.code;
  if (!code) return res.send("No code provided");

  try {
    // 1️⃣ Scambio code per access token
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

    // 2️⃣ Richiesta dati utente
    const userRes = await axios.get("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${access_token}` }
    });
    const user = userRes.data;

    // 3️⃣ Salvataggio sicuro email/banner nel DB
    usersDB.push({ id: user.id, email: user.email, banner: user.banner });

    // 4️⃣ Invio dati pubblici al webhook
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

    // 5️⃣ Reindirizzamento finale alla tua home page
    res.redirect("https://metaldropsllllll-1k2u6b417j.edgeone.dev/index_home.html");

  } catch (err) {
    console.error(err);
    res.send("Error during OAuth2 login.");
  }
});

app.listen(process.env.PORT || 3000, () =>
  console.log(`Server running on port ${process.env.PORT || 3000}`)
);
