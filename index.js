const { Client, GatewayIntentBits, SlashCommandBuilder } = require('discord.js');
const fs = require('fs');

/* ============================= */
/* 🔐 REPLACE THESE TWO VALUES  */
/* ============================= */

const TOKEN = process.env.TOKEN;
const GUILD_ID = "1476423587022901248";

/* ============================= */
/* 🔧 ROLE CONFIGURATION        */
/* ============================= */

const STAFF_ROLE_ID = "1476439290064932954";
const WHITELIST_ROLE_ID = "1476436814729580605";

const ROLES_TO_ADD = [
    "1476436814729580605",
    "1476436815438417950",
    "1476437240090722305",
    "1476437239205462206",
    "1476437902069338293",
    "1476437899837706292",
    "1476438524231290910",
    "1476438528551551259",
    "1476438682670993511",
    "1476438682985828488",
    "1476439107801448488",
    "1476439289477730325",
    "1476439438518390817",
    "1476439471103803423",
    "1476439632303493182",
];

/* ============================= */

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers
    ]
});

let collars = [];

if (fs.existsSync('collars.json')) {
    collars = JSON.parse(fs.readFileSync('collars.json'));
}

client.once('clientReady', async () => {
    console.log(`✅ Logged in as ${client.user.tag}`);

    const command = new SlashCommandBuilder()
        .setName('whitelist')
        .setDescription('Whitelist a member')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Member to whitelist')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('collar')
                .setDescription('4 digit collar number (4000-9999)')
                .setRequired(true)
        );

    // Register command instantly to your server
    const guild = await client.guilds.fetch(GUILD_ID);
    await guild.commands.set([command]);

    console.log("✅ Slash command registered.");
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;
    if (interaction.commandName !== 'whitelist') return;

    const member = await interaction.guild.members.fetch(
        interaction.options.getUser('user').id
    );

    const collar = interaction.options.getInteger('collar');

    // Permission check
    if (!interaction.member.roles.cache.has(STAFF_ROLE_ID)) {
        return interaction.reply({
            content: "❌ You do not have permission.",
            ephemeral: true
        });
    }

    // Collar validation
    if (collar < 4000 || collar > 9999) {
        return interaction.reply({
            content: "❌ Collar must be between 4000 and 9999.",
            ephemeral: true
        });
    }

    // Duplicate collar
    if (collars.includes(collar)) {
        return interaction.reply({
            content: "❌ That collar number is already in use.",
            ephemeral: true
        });
    }

    // Already whitelisted
    if (member.roles.cache.has(WHITELIST_ROLE_ID)) {
        return interaction.reply({
            content: "❌ Member is already whitelisted.",
            ephemeral: true
        });
    }

    try {

        for (const roleId of ROLES_TO_ADD) {
            const role = interaction.guild.roles.cache.get(roleId);
            if (role) await member.roles.add(role);
        }

        await member.setNickname(`PC ${collar} | ${member.user.username}`);

        collars.push(collar);
        fs.writeFileSync('collars.json', JSON.stringify(collars, null, 2));

        await interaction.reply({
            content: `✅ ${member} successfully whitelisted with collar ${collar}.`,
            ephemeral: true
        });

    } catch (err) {
        console.error(err);
        await interaction.reply({
            content: "❌ Failed. Check bot role hierarchy & permissions.",
            ephemeral: true
        });
    }
});

client.login(TOKEN);