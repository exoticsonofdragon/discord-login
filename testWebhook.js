import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

axios.post(process.env.WEBHOOK_URL, {
  embeds: [
    {
      title: "New Login",
      fields: [
        { name: "Username", value: "not.exotic.ton", inline: true },
        { name: "ID", value: "59859029440389", inline: true }
      ],
      thumbnail: { url: "https://via.placeholder.com/128" }
    }
  ]
})
.then(() => {
  console.log("Webhook inviato con successo!");
})
.catch(err => {
  console.error("Errore webhook:", err.response?.data || err.message);
});
