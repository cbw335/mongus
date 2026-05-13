const {
    Client,
    GatewayIntentBits,
    Events,
    REST,
    Routes,
    SlashCommandBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

// ======================
// 설정
// ======================

const TOKEN = process.env.TOKEN;
const CLIENT_ID = '1504053523623575634';
const GUILD_ID = '1048201547126951936';

const ROLE_ID = '1504088141814829168';

// ======================

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

// 슬래시 명령어 등록
const commands = [
    new SlashCommandBuilder()
        .setName('애도')
        .setDescription('"내 잠든 그대를 기릴 테니."')
        .toJSON()
];

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
    try {

        console.log('슬래시 명령어 등록 중...');

        await rest.put(
            Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
            { body: commands }
        );

        console.log('슬래시 명령어 등록 완료!');

    } catch (error) {
        console.error(error);
    }
})();

// 봇 준비 완료
client.once(Events.ClientReady, () => {
    console.log(`${client.user.tag} 로그인 완료`);
});

// 상호작용 처리
client.on(Events.InteractionCreate, async (interaction) => {

    // 슬래시 명령어
    if (interaction.isChatInputCommand()) {

        if (interaction.commandName === '애도') {

            const button = new ButtonBuilder()
                .setCustomId('restore_role')
                .setLabel('애도')
                .setStyle(ButtonStyle.Success);

            const row = new ActionRowBuilder()
                .addComponents(button);

            await interaction.reply({
                content: '"관리인가, 아니면 애도인가?"',
                components: [row]
            });
        }
    }

    // 버튼 클릭
    if (interaction.isButton()) {

        if (interaction.customId === 'restore_role') {

            const member = interaction.member;
            const role = interaction.guild.roles.cache.get(ROLE_ID);

            if (!role) {
                return interaction.reply({
                    content: '"애착 작업은 옳지 않았소…"',
                    ephemeral: true
                });
            }

            // 이미 역할 있는 경우
            if (member.roles.cache.has(ROLE_ID)) {
                return interaction.reply({
                    content: '"억압 작업이 성공했소."',
                    ephemeral: true
                });
            }

            // 역할 지급
            await member.roles.add(role);

            console.log(`${member.user.tag} 역할 지급`);

            // 버튼 제거
            await interaction.update({
                content: '"그대 또한 잠들게."',
                components: []
            });

            // 10분 후 역할 제거
            setTimeout(async () => {

                try {

                    const updatedMember =
                        await interaction.guild.members.fetch(member.id);

                    if (updatedMember.roles.cache.has(ROLE_ID)) {

                        await updatedMember.roles.remove(role);

                        console.log(`${updatedMember.user.tag} 역할 제거 완료`);
                    }

                } catch (error) {
                    console.error(error);
                }

            }, 10 * 60 * 1000);
        }
    }
});

client.login(TOKEN);