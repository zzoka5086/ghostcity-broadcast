const {
    Client,
    GatewayIntentBits,
    PermissionsBitField
} = require("discord.js");

const TOKEN = process.env.TOKEN;

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.once("ready", () => {
    console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {

    if (message.author.bot) return;

    if (
        !message.member.permissions.has(
            PermissionsBitField.Flags.Administrator
        )
    ) return;

    if (!message.content.startsWith("!bc ")) return;

    const text = message.content.slice(4);

    const members = await message.guild.members.fetch();

    let sent = 0;
    let failed = 0;

    await message.reply("📢 بدأ البرودكاست...");

    for (const [, member] of members) {

        if (member.user.bot) continue;

        try {

            await member.send(
`👻 Ghost City

📢 رسالة من الإدارة

${text}`
            );

            sent++;

        } catch {

            failed++;

        }

    }

    await message.channel.send(
`✅ تم الإرسال إلى ${sent} عضو
❌ فشل الإرسال إلى ${failed} عضو`
    );

});

client.login(TOKEN);