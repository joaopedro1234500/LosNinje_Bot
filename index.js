
require("dotenv").config();

const fs = require("node:fs");
const {
  Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder,
  PermissionFlagsBits, ChannelType, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle
} = require("discord.js");

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
  console.error("Configure DISCORD_TOKEN, CLIENT_ID e GUILD_ID no arquivo .env.");
  process.exit(1);
}

const CONFIG_FILE = "./config.json";

function loadConfig() {
  const defaults = {
    autoroleId: null,
    welcomeChannelId: null,
    decisionsChannelId: null,
    recruitmentUrl: "https://peppy-granita-f850a1.netlify.app/"
  };

  try {
    return { ...defaults, ...JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8")) };
  } catch {
    return defaults;
  }
}

function saveConfig(config) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

let config = loadConfig();

const admin = PermissionFlagsBits.Administrator;

const commands = [
  new SlashCommandBuilder()
    .setName("configurar-cargo")
    .setDescription("Define o cargo automático para novos membros.")
    .setDefaultMemberPermissions(admin)
    .addRoleOption(o => o.setName("cargo")
      .setDescription("Cargo que será entregue ao entrar")
      .setRequired(true)),

  new SlashCommandBuilder()
    .setName("configurar-boasvindas")
    .setDescription("Define o canal de boas-vindas.")
    .setDefaultMemberPermissions(admin)
    .addChannelOption(o => o.setName("canal")
      .setDescription("Canal de boas-vindas")
      .addChannelTypes(ChannelType.GuildText)
      .setRequired(true)),

  new SlashCommandBuilder()
    .setName("configurar-decisoes")
    .setDescription("Define o canal onde as decisões serão publicadas.")
    .setDefaultMemberPermissions(admin)
    .addChannelOption(o => o.setName("canal")
      .setDescription("Canal de texto de decisões")
      .addChannelTypes(ChannelType.GuildText)
      .setRequired(true)),

  new SlashCommandBuilder()
    .setName("configurar-link")
    .setDescription("Define o link do formulário de recrutamento.")
    .setDefaultMemberPermissions(admin)
    .addStringOption(o => o.setName("url")
      .setDescription("Link completo do formulário")
      .setRequired(true)),

  new SlashCommandBuilder()
    .setName("recrutamento")
    .setDescription("Publica o aviso de recrutamento com botão para o formulário.")
    .setDefaultMemberPermissions(admin)
    .addChannelOption(o => o.setName("canal")
      .setDescription("Canal onde o aviso será publicado")
      .addChannelTypes(ChannelType.GuildText)
      .setRequired(true)),

  new SlashCommandBuilder()
    .setName("decisao")
    .setDescription("Publica uma decisão no canal configurado.")
    .setDefaultMemberPermissions(admin)
    .addStringOption(o => o.setName("texto")
      .setDescription("Texto da decisão")
      .setRequired(true)),

  new SlashCommandBuilder()
    .setName("anunciar")
    .setDescription("Envia um anúncio em um canal.")
    .setDefaultMemberPermissions(admin)
    .addChannelOption(o => o.setName("canal")
      .setDescription("Canal de destino")
      .addChannelTypes(ChannelType.GuildText)
      .setRequired(true))
    .addStringOption(o => o.setName("mensagem")
      .setDescription("Texto do anúncio")
      .setRequired(true)),

  new SlashCommandBuilder()
    .setName("limpar")
    .setDescription("Apaga mensagens recentes de um canal.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption(o => o.setName("quantidade")
      .setDescription("Quantidade de mensagens (1 a 100)")
      .setMinValue(1)
      .setMaxValue(100)
      .setRequired(true)),

  new SlashCommandBuilder()
    .setName("timeout")
    .setDescription("Aplica timeout temporário em um membro.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName("membro")
      .setDescription("Membro")
      .setRequired(true))
    .addIntegerOption(o => o.setName("minutos")
      .setDescription("Duração em minutos (1 a 40320)")
      .setMinValue(1)
      .setMaxValue(40320)
      .setRequired(true))
    .addStringOption(o => o.setName("motivo")
      .setDescription("Motivo")
      .setRequired(false))
].map(c => c.toJSON());

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

async function registerCommands() {
  const rest = new REST({ version: "10" }).setToken(DISCORD_TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: commands }
  );

  console.log("Comandos registrados no servidor.");
}

client.once("ready", () => {
  console.log(`Bot conectado como ${client.user.tag}`);
});

// SISTEMA DE ENTRADA: CARGO AUTOMÁTICO E BOAS-VINDAS

client.on("guildMemberAdd", async member => {

  // Entregar cargo automático
  if (config.autoroleId) {
    try {
      const role = await member.guild.roles.fetch(config.autoroleId);

      if (role && role.editable) {
        await member.roles.add(role, "Cargo automático de boas-vindas");
        console.log(`Cargo entregue para ${member.user.tag}`);
      } else {
        console.error("Cargo não encontrado ou não pode ser gerenciado pelo bot.");
      }
    } catch (error) {
      console.error("Erro ao entregar cargo:", error);
    }
  }

  // Enviar mensagem de boas-vindas
  if (config.welcomeChannelId) {
    try {
      const channel = await member.guild.channels.fetch(
        config.welcomeChannelId
      );

      if (channel && channel.isTextBased()) {
        const embed = new EmbedBuilder()
          .setColor(0x808080)
          .setTitle("👋 BEM-VINDO À LOS NINJE!")
          .setDescription(
            `Olá ${member}! Seja muito bem-vindo(a) ao servidor **${member.guild.name}**! 🥷\n\nEsperamos que você faça uma boa caminhada conosco!\n\n👑 **LIDERANÇA**\nA organização é conduzida por uma hierarquia. Respeite os superiores, siga as diretrizes e mantenha sempre a postura.\n\n🔰 **HIERARQUIA**\nCada integrante possui seu papel e sua responsabilidade dentro da organização.\n\n📊 **Agora somos ${member.guild.memberCount} membros!**\n\n**LOS NINJE #RETURN — DISCIPLINA, RESPEITO E UNIÃO.**`
          )
          .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
          .setFooter({
            text: "LOS NINJE #RETURN"
          })
          .setTimestamp();

        // A imagem welcome.png deve ficar na mesma pasta do index.js.
        const welcomeImagePath = "./welcome.png";
        const welcomeFiles = fs.existsSync(welcomeImagePath)
          ? [{ attachment: welcomeImagePath, name: "welcome.png" }]
          : [];

        if (welcomeFiles.length > 0) {
          embed.setImage("attachment://welcome.png");
        } else {
          console.warn("Imagem welcome.png não encontrada na pasta do bot.");
        }

        await channel.send({
          embeds: [embed],
          files: welcomeFiles
        });

        console.log(`Boas-vindas enviadas para ${member.user.tag}`);
      }
    } catch (error) {
      console.error("Erro ao enviar boas-vindas:", error);
    }
  }
});

// SISTEMA DE COMANDOS

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  try {
    const name = interaction.commandName;

    if (name === "configurar-cargo") {
      const role = interaction.options.getRole("cargo");

      if (role.id === interaction.guild.id) {
        return interaction.reply({
          content: "Não é possível definir @everyone como cargo automático.",
          ephemeral: true
        });
      }

      config.autoroleId = role.id;
      saveConfig(config);

      return interaction.reply({
        content: `✅ Cargo automático definido: ${role}. Confira se o cargo do bot está acima dele na lista de cargos.`,
        ephemeral: true
      });
    }

    if (name === "configurar-boasvindas") {
      const channel = interaction.options.getChannel("canal");

      config.welcomeChannelId = channel.id;
      saveConfig(config);

      return interaction.reply({
        content: `✅ Canal de boas-vindas definido: ${channel}.`,
        ephemeral: true
      });
    }

    if (name === "configurar-decisoes") {
      const channel = interaction.options.getChannel("canal");

      config.decisionsChannelId = channel.id;
      saveConfig(config);

      return interaction.reply({
        content: `✅ Canal de decisões definido: ${channel}.`,
        ephemeral: true
      });
    }

    if (name === "configurar-link") {
      const url = interaction.options.getString("url");

      try {
        const parsed = new URL(url);

        if (!["http:", "https:"].includes(parsed.protocol)) {
          throw new Error("URL inválida");
        }
      } catch {
        return interaction.reply({
          content: "❌ Envie um link válido começando com https://",
          ephemeral: true
        });
      }

      config.recruitmentUrl = url;
      saveConfig(config);

      return interaction.reply({
        content: "✅ Link do formulário atualizado.",
        ephemeral: true
      });
    }

    if (name === "recrutamento") {
      const channel = interaction.options.getChannel("canal");

      const embed = new EmbedBuilder()
        .setColor(0x808080)
        .setTitle("📋 RECRUTAMENTO — LOS NINJE")
        .setDescription(
          "📝 **Quer fazer parte da Los Ninje?**\n\nPreencha seu formulário pelo link abaixo. Depois, envie sua inscrição no canal indicado pela liderança e aguarde a avaliação.\n\n🥷 Boa sorte!"
        )
        .setFooter({
          text: "LOS NINJE • Processo de recrutamento"
        })
        .setTimestamp();

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setLabel("Preencher formulário")
          .setStyle(ButtonStyle.Link)
          .setURL(config.recruitmentUrl)
      );

      await channel.send({
        embeds: [embed],
        components: [row]
      });

      return interaction.reply({
        content: `✅ Aviso de recrutamento publicado em ${channel}.`,
        ephemeral: true
      });
    }

    if (name === "decisao") {
      if (!config.decisionsChannelId) {
        return interaction.reply({
          content: "Configure primeiro o canal com /configurar-decisoes.",
          ephemeral: true
        });
      }

      const channel = await interaction.guild.channels.fetch(
        config.decisionsChannelId
      );

      if (!channel) {
        return interaction.reply({
          content: "❌ O canal configurado não foi encontrado. Configure novamente.",
          ephemeral: true
        });
      }

      const text = interaction.options.getString("texto");

      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle("⚖️ DECISÃO OFICIAL")
        .setDescription(text)
        .addFields({
          name: "Responsável",
          value: `${interaction.user}`
        })
        .setTimestamp();

      await channel.send({ embeds: [embed] });

      return interaction.reply({
        content: `✅ Decisão publicada em ${channel}.`,
        ephemeral: true
      });
    }

    if (name === "anunciar") {
      const channel = interaction.options.getChannel("canal");
      const message = interaction.options.getString("mensagem");

      await channel.send({ content: message });

      return interaction.reply({
        content: `✅ Anúncio enviado em ${channel}.`,
        ephemeral: true
      });
    }

    if (name === "limpar") {
      const amount = interaction.options.getInteger("quantidade");

      const deleted = await interaction.channel.bulkDelete(amount, true);

      return interaction.reply({
        content: `🧹 ${deleted.size} mensagem(ns) apagada(s). Mensagens com mais de 14 dias não podem ser removidas em lote.`,
        ephemeral: true
      });
    }

    if (name === "timeout") {
      const user = interaction.options.getUser("membro");
      const minutes = interaction.options.getInteger("minutos");
      const reason = interaction.options.getString("motivo") || "Sem motivo informado";

      const member = await interaction.guild.members.fetch(user.id);

      if (!member.moderatable) {
        return interaction.reply({
          content: "❌ Não consigo aplicar timeout nesse membro. Confira a hierarquia de cargos e permissões.",
          ephemeral: true
        });
      }

      await member.timeout(
        minutes * 60 * 1000,
        `${reason} | Por: ${interaction.user.tag}`
      );

      return interaction.reply({
        content: `🔇 ${user} recebeu timeout por ${minutes} minuto(s). Motivo: ${reason}`,
        ephemeral: false
      });
    }

  } catch (error) {
    console.error("Erro ao executar comando:", error);

    const response = {
      content: "❌ Ocorreu um erro ao executar esse comando. Confira as permissões do bot e os registros da hospedagem.",
      ephemeral: true
    };

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(response).catch(() => {});
    } else {
      await interaction.reply(response).catch(() => {});
    }
  }
});

// INICIAR BOT

(async () => {
  try {
    await registerCommands();
    await client.login(DISCORD_TOKEN);
  } catch (error) {
    console.error("Falha ao iniciar o bot:", error);
    process.exit(1);
  }
})();
