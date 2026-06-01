const { Client, MessageActionRow, MessageButton } = require('discord.js');
const client = new Client({ intents: ['GUILDS', 'GUILD_MESSAGES', 'MESSAGE_CONTENT'] });

const diaries = {}; 
let diaryCounter = 1;
let logChannelId = null; 

client.once('ready', function() {
    console.log('🤖 البوت جاهز وشغال باسم: ' + client.user.tag);
});

client.on('messageCreate', async function(message) {
    if (message.author.bot) return;

    if (message.content.startsWith('!setup') && message.member.permissions.has('ADMINISTRATOR')) {
        logChannelId = message.channel.id;
        return message.reply('✅ تم تحديد هذا الروم كمكان للمذكرات!');
    }

    if (message.content.startsWith('!مذكرة ')) {
        if (!logChannelId) return message.reply('❌ يجب على الأونر تحديد الروم أولاً باستخدام أمر !setup');
        
        var args = message.content.slice(7).split('/'); 
        var text = args[0] ? args[0].trim() : null;
        var password = args[1] ? args[1].trim() : null;

        if (!text || !password) {
            return message.reply('⚠️ الطريقة الصحيحة: `!مذكرة نص المذكرة هنا / الرقم السري`');
        }

        var currentId = diaryCounter++;
        diaries[currentId] = { authorId: message.author.id, text: text, password: password };

        await message.delete().catch(function() {});

        var channel = client.channels.cache.get(logChannelId);
        var row = new MessageActionRow().addComponents(
            new MessageButton()
                .setCustomId('read_diary_' + currentId)
                .setLabel('🔒 قراءة المذكرة')
                .setStyle('PRIMARY')
        );

        await channel.send({
            content: '📝 **مذكرة جديدة**\n**الكاتب:** <@' + message.author.id + '>\n**رقم المذكرة:** #' + currentId + '\n اضغط على الزر أدناه وادخل الرقم السري لقراءتها.',
            components: [row] client.on('interactionCreate', async function(interaction) {
    if (interaction.isButton() && interaction.customId.startsWith('read_diary_')) {
        var diaryId = interaction.customId.split('_')[2];
        
        const modal = {
            title: 'قفل الخصوصية 🔒',
            customId: 'modal_' + diaryId,
            components: [
                {
                    type: 'ACTION_ROW',
                    components: [
                        {
                            type: 'TEXT_INPUT',
                            customId: 'diary_password',
                            label: 'أدخل الرقم السري للمذكرة:',
                            style: 'SHORT',
                            required: true
                        }
                    ]
                }
            ]
        };
        
        await interaction.showModal(modal);
    }

    if (interaction.isModalSubmit && interaction.isModalSubmit() && interaction.customId.startsWith('modal_')) {
        var diaryId = interaction.customId.split('_')[1];
        var inputPassword = interaction.fields.getTextInputValue('diary_password');
        var diary = diaries[diaryId];

        if (!diary) return interaction.reply({ content: '❌ عذراً، لم يتم العثور على هذه المذكرة.', ephemeral: true });

        if (inputPassword === diary.password) {
            await interaction.reply({ content: '🔓 **محتوى المذكرة المخفية:**\n\n' + diary.text, ephemeral: true });
        } else {
            await interaction.reply({ content: '❌ الرقم السري خاطئ! لا يمكنك قراءة المذكرة.', ephemeral: true });
        }
    }
});

client.login('MTUxMDg3MTIzNDkyODMxNjQ4Nw.G9zJe7.cRqUUJwByhYqscH7MWO5TCJo5uNeQX7UNacOzI');

        });
    }
});
