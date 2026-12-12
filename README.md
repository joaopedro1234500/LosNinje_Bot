# Bot da Los Ninje

Bot inicial em Discord.js v14 com:
- Cargo automático para novos membros.
- Canal de decisões e comando `/decisao`.
- Aviso de recrutamento com botão para abrir o formulário.
- Comando `/anunciar`.
- Moderação: `/limpar` e `/timeout`.
- Comandos de configuração para administrador.

## 1. Criar o bot no Discord
1. Acesse https://discord.com/developers/applications e crie uma aplicação.
2. Em **Bot**, crie o bot e copie o token. Não compartilhe esse token.
3. Em **OAuth2 > URL Generator**, selecione `bot` e `applications.commands`.
4. Dê permissões: View Channels, Send Messages, Embed Links, Read Message History, Manage Roles, Manage Messages, Moderate Members.
5. Convide o bot para seu servidor.
6. Em **Bot > Privileged Gateway Intents**, ative **Server Members Intent**.

## 2. Configurar
1. Renomeie `.env.example` para `.env`.
2. Preencha `DISCORD_TOKEN`, `CLIENT_ID` e `GUILD_ID`.
   - `CLIENT_ID`: Application ID na página General Information.
   - `GUILD_ID`: ID do servidor. Ative o Modo Desenvolvedor no Discord, clique com o botão direito no servidor e copie o ID.
3. Instale Node.js 18.17 ou superior.
4. No terminal, dentro da pasta, execute:
   ```bash
   npm install
   npm start
   ```

## 3. Configurar dentro do Discord
- `/configurar-cargo cargo:@Cargo` — define o cargo automático.
- `/configurar-decisoes canal:#decisões` — define onde publicar decisões.
- `/configurar-link url:https://...` — altera o link do formulário.
- `/recrutamento canal:#recrutamento` — publica o aviso com botão.
- `/decisao texto:...` — publica uma decisão.
- `/anunciar canal:#canal mensagem:...` — envia um anúncio.
- `/limpar quantidade:10` — apaga até 100 mensagens recentes.
- `/timeout membro:@Pessoa minutos:10 motivo:...` — aplica timeout.

## Importante
- O cargo mais alto do bot precisa ficar acima do cargo automático e dos cargos dos membros que ele deve moderar.
- Para atribuir cargos, o bot precisa da permissão **Gerenciar cargos**.
- Para moderar, precisa de **Gerenciar mensagens** e **Moderar membros**.
- A hospedagem precisa manter o processo Node.js ativo. O arquivo `config.json` é criado automaticamente e deve persistir entre reinicializações; se a hospedagem apagar arquivos locais ao reiniciar, configure armazenamento persistente.
- Nunca envie seu token em conversas, prints ou canais do Discord. Se ele vazar, gere outro no Developer Portal.
- Este é um primeiro pacote funcional; comandos, permissões e textos podem ser adaptados ao servidor.
