const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send("Bot está online!");
});

require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const acoes = {};
let painelId = null;

// 🔥 CONTINGENTE
const contingentes = {
  "Açougue": 9,
  "Auditório": 7,
  "Banco Central": 12,
  "Departamento Policial Rota 68": 6,
  "Banco Paleto": 10,
  "Ammunation": 3,
  "Bebidas": 4,
  "Porta Aviões": 12,
  "Fleeca 68": 9,
  "Fleeca Chaves": 9,
  "Fleeca Life": 9,
  "Fleeca Praia": 9,
  "Fleeca Shopping": 9,
  "Galinheiro": 8,
  "Joalheria": 8,
  "Madereira": 8,
  "Comedy": 5,
  "Loja De Penhores Rota 68": 5,
  "Lojinha": 4,
  "Mergulhador": 6,
  "Observatório": 8,
  "Planet": 8,
  "Prefeitura": 6,
  "Yellow Jack": 6,
  "Nióbio": 14
};

// 🔥 ARMAMENTO
const armamentos = {
  "Açougue": "SMG e FUZIL",
  "Auditório": "PT",
  "Banco Central": "FUZIL",
  "Departamento Policial Rota 68": "PT e SMG",
  "Banco Paleto": "FUZIL",
  "Ammunation": "PT",
  "Bebidas": "PT",
  "Porta Aviões": "FUZIL",
  "Fleeca 68": "SMG e FUZIL",
  "Fleeca Chaves": "SMG e FUZIL",
  "Fleeca Life": "SMG e FUZIL",
  "Fleeca Praia": "SMG e FUZIL",
  "Fleeca Shopping": "SMG e FUZIL",
  "Galinheiro": "SMG e FUZIL",
  "Joalheria": "SMG",
  "Madereira": "PT",
  "Comedy": "PT",
  "Loja De Penhores Rota 68": "PT",
  "Lojinha": "PT",
  "Mergulhador": "PT",
  "Observatório": "PT",
  "Planet": "PT",
  "Prefeitura": "PT",
  "Yellow Jack": "PT",
  "Nióbio": "FUZIL"
};

const listaAcoes = Object.keys(contingentes);

client.once('ready', () => {
  console.log(`Logado como ${client.user.tag}`);
});

// 🔥 PAINEL BGK (AMARELO NEON + NOVO ÍCONE)
async function enviarPainel(canal) {

  const menu = new StringSelectMenuBuilder()
    .setCustomId('select_acao')
    .setPlaceholder('🚨 Selecione uma ação...')
    .addOptions(listaAcoes.map(a => ({ label: a, value: a })));

  const embed = new EmbedBuilder()
    .setTitle('🚨 RELATÓRIO DE AÇÕES - CALI')
    .setDescription(
      `> 🔵 **Sistema de gerenciamento de ações**\n` +
      `> 📋 Escolha uma operação no menu abaixo\n\n` +
      `⚠️ *Controle total das ações em tempo real*`
    )
    .setColor('#00BFFF') // 🔥 AMARELO NEON
    .setImage('https://media.discordapp.net/attachments/1498166599495192727/1528121556503498853/file_00000000a3c8820e994ae9f55913f43c.png?ex=6a5e771a&is=6a5d259a&hm=cbc4922eac96b83ae16d2ff28e1f182353bcc549161eadd641e6ccaaefc4e653&=&format=webp&quality=lossless&width=1521&height=856') // 🔥 TROCADO AQUI
    .setThumbnail('https://media.discordapp.net/attachments/1498166599495192727/1528121556503498853/file_00000000a3c8820e994ae9f55913f43c.png?ex=6a5e771a&is=6a5d259a&hm=cbc4922eac96b83ae16d2ff28e1f182353bcc549161eadd641e6ccaaefc4e653&=&format=webp&quality=lossless&width=1521&height=856')
    .setFooter({
      text: 'CALI • Sistema de Ações',
      iconURL: 'https://media.discordapp.net/attachments/1498166599495192727/1528121556503498853/file_00000000a3c8820e994ae9f55913f43c.png?ex=6a5e771a&is=6a5d259a&hm=cbc4922eac96b83ae16d2ff28e1f182353bcc549161eadd641e6ccaaefc4e653&=&format=webp&quality=lossless&width=1521&height=856'
    })
    .setTimestamp();

  try {
    if (painelId) {
      const oldMsg = await canal.messages.fetch(painelId).catch(() => null);
      if (oldMsg) await oldMsg.delete().catch(() => null);
    }

    const novaMsg = await canal.send({
      embeds: [embed],
      components: [new ActionRowBuilder().addComponents(menu)]
    });

    painelId = novaMsg.id;

  } catch (err) {
    console.error(err);
  }
}

client.on('interactionCreate', async (interaction) => {

  if (interaction.isChatInputCommand() && interaction.commandName === 'painel') {
    return enviarPainel(interaction.channel);
  }

  if (interaction.isStringSelectMenu() && interaction.customId === 'select_acao') {

    const nome = interaction.values[0];
    const limite = contingentes[nome];
    const arma = armamentos[nome];

    acoes[nome] = {
      participantes: [],
      responsavel: interaction.user,
      limite,
      arma
    };

    const embed = new EmbedBuilder()
      .setTitle(`🟢 Relatório em Andamento: ${nome}`)
      .addFields(
        { name: 'Contingente', value: `0/${limite}`, inline: true },
        { name: 'Armamento', value: arma, inline: true },
        { name: 'Responsável', value: `${interaction.user}`, inline: false },
        { name: `Participantes (0/${limite})`, value: 'Nenhum', inline: false },
        { name: 'Resultado', value: 'Aguardando definição...', inline: false }
      )
      .setColor('#00BFFF');

    const botoes = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`entrar_${nome}`).setLabel('Participar').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId(`sair_${nome}`).setLabel('Sair').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId(`finalizar_${nome}`).setLabel('Finalizar').setStyle(ButtonStyle.Secondary)
    );

    const msg = await interaction.reply({
      embeds: [embed],
      components: [botoes],
      fetchReply: true
    });

    acoes[nome].mensagemId = msg.id;

    enviarPainel(interaction.channel);
  }

  if (interaction.isButton()) {

    const [tipo, nome] = interaction.customId.split('_');
    const acao = acoes[nome];
    if (!acao) return;

    if (tipo === 'finalizar' && interaction.user.id !== acao.responsavel.id) {
      await interaction.reply({ content: 'Apenas o responsável pode finalizar!', ephemeral: true });
      setTimeout(() => interaction.deleteReply().catch(() => {}), 5000);
      return;
    }

    if (tipo === 'entrar') {
      if (acao.participantes.length >= acao.limite) {
        await interaction.reply({ content: 'Limite atingido', ephemeral: true });
        setTimeout(() => interaction.deleteReply().catch(() => {}), 5000);
        return;
      }

      if (!acao.participantes.includes(interaction.user.id))
        acao.participantes.push(interaction.user.id);
    }

    if (tipo === 'sair') {
      acao.participantes = acao.participantes.filter(id => id !== interaction.user.id);
    }

    if (tipo === 'finalizar') {

      const menu = new StringSelectMenuBuilder()
        .setCustomId(`resultado_${nome}`)
        .addOptions([
          { label: 'Vitória', value: 'vitoria' },
          { label: 'Derrota', value: 'derrota' },
          { label: 'Cancelar', value: 'cancelado' }
        ]);

      await interaction.reply({
        content: 'Selecione o resultado:',
        components: [new ActionRowBuilder().addComponents(menu)],
        ephemeral: true
      });

      setTimeout(() => interaction.deleteReply().catch(() => {}), 5000);
      return;
    }

    atualizarEmbed(interaction, nome);
  }

  if (interaction.isStringSelectMenu() && interaction.customId.startsWith('resultado_')) {

    const nome = interaction.customId.split('_')[1];
    const resultado = interaction.values[0];
    const acao = acoes[nome];
    if (!acao) return;

    let texto = '❌ CANCELADO';
    let cor = '#808080';

    if (resultado === 'vitoria') {
      texto = '🏆 VITÓRIA';
      cor = '#00ff00';
    }

    if (resultado === 'derrota') {
      texto = '💀 DERROTA';
      cor = '#ff0000';
    }

    const lista = acao.participantes.map((id, i) => `${i + 1}. <@${id}>`).join('\n') || 'Nenhum';

    const embed = new EmbedBuilder()
      .setTitle(`🛑 Relatório Encerrado: ${nome}`)
      .addFields(
        { name: 'Contingente', value: `${acao.participantes.length}/${acao.limite}`, inline: true },
        { name: 'Armamento', value: acao.arma, inline: true },
        { name: 'Responsável', value: `${acao.responsavel}`, inline: false },
        { name: `Participantes (${acao.participantes.length}/${acao.limite})`, value: lista, inline: false },
        { name: 'Resultado Final', value: texto, inline: false }
      )
      .setColor(cor);

    try {
      const mensagem = await interaction.channel.messages.fetch(acao.mensagemId);

      await mensagem.edit({
        embeds: [embed],
        components: []
      });

      await interaction.reply({
        content: '✅ Ação finalizada!',
        ephemeral: true
      });

      setTimeout(() => interaction.deleteReply().catch(() => {}), 5000);

    } catch (err) {
      console.error(err);
    }
  }

});

// 🔥 ATUALIZA EMBED
function atualizarEmbed(interaction, nome) {

  const acao = acoes[nome];

  const lista = acao.participantes.map((id, i) => `${i + 1}. <@${id}>`).join('\n') || 'Nenhum';

  const embed = new EmbedBuilder()
    .setTitle(`🟢 Relatório em Andamento: ${nome}`)
    .addFields(
      { name: 'Contingente', value: `${acao.participantes.length}/${acao.limite}`, inline: true },
      { name: 'Armamento', value: acao.arma, inline: true },
      { name: 'Responsável', value: `${acao.responsavel}`, inline: false },
      { name: `Participantes (${acao.participantes.length}/${acao.limite})`, value: lista, inline: false },
      { name: 'Resultado', value: 'Aguardando definição...', inline: false }
    )
    .setColor('#00BFFF');

  interaction.update({
    embeds: [embed],
    components: interaction.message.components
  });
}
console.log("TOKEN:", process.env.TOKEN);
// 🔥 LOGIN
client.login(process.env.TOKEN);

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor web ativo na porta ${PORT}`);
});