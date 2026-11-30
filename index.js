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
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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

    // 1) إرسال إلى الشات المحدد عند وجود منشن روم
    if (targetChannel) {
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
            await message.reply("⚠️ اكتب الكلام بعد منشن الشات، مثال: `!rp #الشات أهلاً بالجميع`");
            return;
        }

        try {
            await targetChannel.send(text);
            await message.reply(`✅ تم إرسال الرسالة إلى ${targetChannel}`);
        } catch (error) {
            console.error("❌ Channel send error:", error);
            await message.reply(`❌ تعذر الإرسال إلى ${targetChannel}، تأكد من صلاحيات البوت في هذا الشات.`);
        }
        return;
    }

    // 2) إرسال للخاص (DM) عند عدم وجود منشن روم
    const text = afterCmd.trim();
    if (!text) {
        await message.reply("⚠️ اكتب الرسالة بعد الأمر، مثال: `!rp أهلاً بالجميع` أو `!rp #الشات أهلاً بالجميع`");
        return;
    }

    let sent = 0;
    let failed = 0;

    await message.reply("📢 بدأ الإرسال للخاص...");

    try {
        const members = await message.guild.members.fetch();

        for (const [, member] of members) {
            if (member.user.bot) continue;

            try {
                await member.send(text);
                sent++;
            } catch (dmErr) {
                failed++;
                console.log(`⚠️ فشل الإرسال إلى ${member.user.tag}: ${dmErr.message}`);
            }

            await sleep(800);
        }

        await message.channel.send(
            `✅ تم الإرسال إلى **${sent}** عضو\n❌ فشل الإرسال إلى **${failed}** عضو`
        );
    } catch (error) {
        console.error("❌ DM broadcast error:", error);
        await message.channel.send(
            "❌ تعذر جلب الأعضاء. تأكد من تفعيل **Server Members Intent** في Developer Portal."
        );
    }
});

client.login(TOKEN);