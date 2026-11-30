const express = require("express");
const { Client, GatewayIntentBits, Events, ChannelType } = require("discord.js");

const TOKEN = process.env.TOKEN;
const PORT = process.env.PORT || 3000;
const OWNER_ID = "989240557400375396";

if (!TOKEN) {
    console.error("❌ TOKEN is missing in environment variables.");
    process.exit(1);
}

const app = express();

app.get("/", (req, res) => {
    res.status(200).send("Ghost City Broadcast Bot Online");
});

app.listen(PORT, () => {
    console.log(`🌐 Server running on port ${PORT}`);
});

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.once(Events.ClientReady, (readyClient) => {
    console.log(`✅ Logged in as ${readyClient.user.tag}`);
});

client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot) return;
    if (!message.guild) return;
    if (message.author.id !== OWNER_ID) return;

    const raw = message.content.trim();
    if (!raw.toLowerCase().startsWith("!rp")) return;

    const afterCmd = raw.slice(3);
    if (afterCmd.length > 0 && !/^\s/.test(afterCmd)) return;

    const targetChannel = message.mentions.channels.first();
    if (!targetChannel) {
        await message.reply("⚠️ منشن الشات بعد الأمر، مثال: `!rp #الشات أهلاً بالجميع`");
        return;
    }

    if (
        targetChannel.type !== ChannelType.GuildText &&
        targetChannel.type !== ChannelType.GuildAnnouncement
    ) {
        await message.reply("⚠️ الروم المحدد ليس شاتاً كتابياً.");
        return;
    }

    const match = afterCmd.match(new RegExp(`<#!?${targetChannel.id}>([\\s\\S]*)`));
    const text = match ? match[1].trim() : "";

    if (!text) {
        await message.reply("⚠️ اكتب الكلام بعد منشن الشات.");
        return;
    }

    try {
        await targetChannel.send(text);
        await message.reply(`✅ تم إرسال الرسالة إلى ${targetChannel}`);
    } catch (error) {
        console.error("❌ Channel send error:", error);
        await message.reply(`❌ تعذر الإرسال إلى ${targetChannel}، تأكد من صلاحيات البوت في هذا الشات.`);
    }
});

client.login(TOKEN);