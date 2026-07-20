const { REST, Routes, SlashCommandBuilder } = require('discord.js');
require('dotenv').config();

const commands = [
  new SlashCommandBuilder()
    .setName('painel')
    .setDescription('Abre o painel de ações')
    .toJSON()
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log('Registrando comandos...');

    await rest.put(
  Routes.applicationCommands('1528619250091032698'),
  { body: commands }
);

    console.log('Comandos registrados com sucesso!');
  } catch (error) {
    console.error(error);
  }
})();