# Login real e dados na nuvem (Firebase) — passo a passo (v14)

Sem fazer nada disto o app continua funcionando **local**, como sempre. Estes passos ligam o login.
Tempo: 20 a 30 minutos. Cada passo diz **o que fazer** e **por quê**.

## Conceitos (leia uma vez)

- **Authentication** = a "portaria": confirma *quem é você* (e-mail e senha). Não guarda perfil nem tags.
- **Firestore Database** = o "arquivo": guarda os dados (perfil, tags, @ reservados, banimentos).
- **Regras do Firestore** = o "porteiro do arquivo": dizem *quem lê e escreve o quê*.
- **firebaseConfig** = o "endereço" do seu projeto, que o app usa para achá-lo.
- **Carimbo** = chave aleatória + assinatura SHA-256 do código do app. Quem tem código alterado ou versão antiga some da sala.

## Parte A — No Firebase (https://console.firebase.google.com)

1. **Adicionar projeto** (pode desligar o Google Analytics). *Por quê:* o projeto é a "casa" de contas e dados; o Resenha não usa Analytics.
2. **Build → Authentication → Vamos começar → Método de login → E-mail/senha → Ativar → Salvar.**
   *Por quê:* todos os métodos de login vêm desligados. Sem este, a tela mostra "Login por e-mail/senha não está ligado".
   E-mail/senha não exige cadastrar domínios autorizados.
3. **Build → Firestore Database → Criar banco de dados →** modo **produção** → região `southamerica-east1` (São Paulo).
   *Por quê:* o modo teste deixa o banco aberto e expira em 30 dias; produção nasce fechado e você libera só o necessário no passo 4.
   A região não pode ser trocada depois.
4. **Firestore → aba Segurança → Regras** (no console antigo era uma aba chamada "Regras"): apague tudo, cole o conteúdo de
   `firebase/firestore.rules` e clique **Publicar**.
   *Por quê:* como o banco nasceu fechado, sem isto o cadastro falha com "permissão insuficiente".
   - Perfil e pacote da conta (`data/users/{uid}/...`): só o dono lê e escreve.
   - @ (`users`) e nome (`names`): logados leem; só o dono cria, muda ou apaga.
   - Banimentos (`bans`): logados leem; só o administrador escreve (passo 12).
5. Engrenagem → **Configurações do projeto → Seus apps → ícone `</>` (Web)** → registre o app (qualquer nome, **sem** Hosting).
   Vai aparecer um `firebaseConfig`. *A apiKey web não é segredo:* quem protege os dados são as Regras.

## Parte B — No código e no GitHub

6. Extraia o zip **dentro da pasta clonada do repositório**, substituindo os arquivos, e rode `ATUALIZAR.bat`
   (Linux/Mac/Termux: `./atualizar.sh`). O zip v14 já traz os dois yml novos em `.github/workflows/`.
7. Abra `docs/app/index.html`, procure `@@FIREBASE` e preencha o bloco `fb-config` **em JSON, com aspas duplas**:

   `{"apiKey":"AIza...","authDomain":"seu-projeto.firebaseapp.com","projectId":"seu-projeto","storageBucket":"seu-projeto.firebasestorage.app","messagingSenderId":"123","appId":"1:123:web:abc","salvarChat":false}`

   O Firebase mostra JavaScript (`apiKey: "..."`); o app quer JSON (`"apiKey":"..."`). Não cole `measurementId`, `import` nem `getAnalytics`.
   `salvarChat:false` mantém o histórico do chat só no aparelho.
8. Faça o commit (ou `ATUALIZAR.bat`). O commit dispara o GitHub Actions.
9. Abra **Actions** e espere ficar verde. Só depois o site e o APK novos valem.
10. **Settings → Actions → General → Workflow permissions → Read and write.**
    *Por quê:* o passo de carimbo grava um commit; com "Read only" ele falha.

## Por que o apk.yml mudou

O app confere o próprio código contra o carimbo gravado no `index.html`. Ao colar o `fb-config` (passo 7), o carimbo antigo fica inválido.
No fluxo antigo, o `apk.yml` montava o APK com o carimbo velho enquanto o `stamp.yml` carimbava depois, tarde demais.
Resultado: o APK se achava "alterado" e sumia da lista dos amigos.

- `apk.yml`: ganhou o job `stamp`, que carimba e grava o commit **antes**; APK, `.exe` e release usam esse commit.
- `stamp.yml`: virou só manual (Actions → Run workflow).
- O app de Windows abre o site publicado; só o APK leva uma cópia do app dentro dele.

## Parte C — Testar e virar administrador

11. Abra o site em **aba anônima** → **Criar conta**. Depois, menu ⋮ → **Conta (login)** mostra seu e-mail.
12. Firebase → **Authentication → Usuários** → copie o **UID** → cole em `firebase/firestore.rules` no lugar de
    `COLE_AQUI_O_UID_DO_ADMIN` → **Publicar** de novo em Firestore → Segurança (Regras).
    *Por quê:* o UID só existe depois de criar a conta. O UID nunca muda; o e-mail pode mudar.
13. Em outro aparelho: **Entrar** com o mesmo e-mail → perfil e tags voltam.
14. No celular, instale o APK novo **uma vez** (ele leva uma cópia do app dentro).

## Se der erro

| O que aparece | Causa | Solução |
|---|---|---|
| "Login por e-mail/senha não está ligado" | método não ativado | passo 2 |
| "A chave (apiKey) está errada" | config colada errada ou sem aspas duplas | passo 7 |
| "permissão insuficiente" (console do navegador) | regras não publicadas ou banco não criado | passos 3 e 4 |
| App abre sem tela de login | `fb-config` vazio ou JSON inválido | passo 7 |
| Passo `stamp` vermelho | permissão do Actions em "Read only" | passo 10 |
| APK some da lista dos amigos | APK montado com carimbo velho | confirme o `apk.yml` novo e rode o build de novo |

## O que fica salvo na conta

- Perfil (nome, @, jogo, tema, tag) em `data/users/{uid}/profile`, sem a foto.
- "Pacote da conta" em `data/users/{uid}/meta`: id do aparelho, tags assinadas e preferências.
- @ e nome ficam presos à conta.
- Histórico do chat **não** vai para a nuvem; para ligar, troque `"salvarChat":false` por `true`.

## Atualizações sem perder nada

- O app confere versão nova a cada 60 s. Se você não está em call, escrevendo nem respondendo, atualiza sozinho; senão mostra "Atualizar agora".
- Antes de reiniciar ele grava tudo (aparelho + nuvem) e migra perfis antigos.
- Se uma versão ruim impedir o app de abrir 3 vezes seguidas, o vigia limpa só o cache e recarrega uma vez (nunca apaga a conta).
- APK: atualização por download do APK novo. Windows e navegador: automática.

## Limites e cuidados

- Plano gratuito (Spark): 50 mil leituras e 20 mil gravações por dia. Sobra para grupos de amigos.
- Se restringir a apiKey por site, inclua `resenhaax.github.io`, `appassets.androidplatform.net` e `tauri.localhost`; o mais simples é não restringir.
- Quem esquecer a senha usa "Esqueci a senha" na tela de login.


## Regras a publicar (v18) — passo a passo curto

1. Abra `firebase/firestore.rules` deste projeto e copie **tudo**.
2. Console do Firebase → **Firestore Database** → aba **Regras** (no console novo: Firestore → Segurança → Regras).
3. Apague o que estiver lá, cole, e troque `COLE_AQUI_O_UID_DO_ADMIN` pelo UID da sua conta (Authentication → Usuários → coluna "UID do usuário").
4. Clique em **Publicar**. Vale na hora.

O que a v18 passa a exigir: conta com e-mail confirmado; só o dono mexe no próprio perfil e @; mensagens com tamanho limitado e assinadas pelo dono do @;
**app versão 18 ou maior** (cliente antigo não manda `v` e perde a gravação); tudo que não está listado é negado.
Para barrar versões mais antigas no futuro, troque o `18` em `versaoOk()` e publique de novo.
