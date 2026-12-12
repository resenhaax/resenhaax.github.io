# Login real e dados na nuvem (Firebase) — passo a passo

Sem fazer nada disto o app continua funcionando local, como sempre. Estes passos ligam o login.

## No site do Firebase (uma vez, uns 10 minutos)

1. Abra https://console.firebase.google.com → **Adicionar projeto** (pode desligar o Google Analytics).
2. **Build → Authentication → Vamos começar → Método de login → E-mail/senha → Ativar → Salvar.**
3. **Build → Firestore Database → Criar banco de dados →** modo **produção** → região `southamerica-east1` (São Paulo).
4. Aba **Regras** do Firestore: apague tudo, cole o conteúdo de `firebase/firestore.rules` e clique **Publicar**.
5. Engrenagem → **Configurações do projeto → Seus apps → ícone `</>` (Web)** → registre o app (qualquer nome, sem Hosting).
   Vai aparecer um `firebaseConfig = { apiKey: "...", ... }`.

## No código (uma vez)

6. Abra `docs/app/index.html` e procure `@@FIREBASE` (fica nas primeiras linhas). Preencha o bloco `fb-config` com os valores copiados,
   **com aspas duplas** (é JSON):

   `{"apiKey":"AIza...","authDomain":"seu-projeto.firebaseapp.com","projectId":"seu-projeto","storageBucket":"seu-projeto.appspot.com","messagingSenderId":"123","appId":"1:123:web:abc","salvarChat":false}`

7. Faça o commit (ou `ATUALIZAR.bat`). O GitHub carimba o app sozinho e o site, o APK e o app de Windows são refeitos.
   **No celular, instale o APK novo uma vez** (o APK leva uma cópia do app dentro dele).

## Depois de publicar

8. Abra o app → menu ⋮ → **Conta (login)** → **Criar conta** (e-mail + senha).
9. Firebase → **Authentication → Usuários** → copie o **UID** da sua conta → cole em `firebase/firestore.rules` no lugar de
   `COLE_AQUI_O_UID_DO_ADMIN` → **Publicar** de novo nas Regras do Firestore. (Só você poderá gravar banimentos.)
10. Em outro aparelho: abra o app → **Entrar** com o mesmo e-mail → perfil, tags e preferências voltam sozinhos.

## O que fica salvo na conta

- Perfil (nome, @, jogo, tema, tag) em `data/users/{uid}/profile`, sem a foto (a foto fica em `users/@seu_nome`).
- "Pacote da conta" em `data/users/{uid}/meta`: id do aparelho (as tags do admin seguem a conta), tags assinadas e preferências.
- O @ e o nome ficam presos à conta: ninguém usa o mesmo @ com outra conta.
- Histórico do chat **não** vai para a nuvem. Para ligar, troque `"salvarChat":false` por `true` (cada mensagem vira um documento; veja os limites abaixo).

## Atualizações sem perder nada

- O app confere versão nova a cada 60 s. Se você não está em call, escrevendo nem respondendo, ele atualiza sozinho.
  Se estiver, mostra a faixa "Atualizar agora" e atualiza quando você terminar.
- **Antes de reiniciar** ele grava tudo (aparelho + nuvem). O perfil de versões antigas é migrado (campos novos ganham valor padrão).
- Se uma versão ruim impedir o app de abrir 3 vezes seguidas, o vigia limpa só o cache e recarrega uma vez (nunca apaga a conta).
- Celular (APK): a atualização é por download do APK novo (o app avisa). Windows e navegador: automática.

## Limites e cuidados

- Plano gratuito (Spark): 50 mil leituras e 20 mil gravações por dia. Cada aparelho lê a lista de `users` ao abrir; para grupos
  de amigos sobra. Com `salvarChat` ligado, cada aparelho lê as últimas 60 mensagens ao abrir.
- A `apiKey` do Firebase web não é segredo (a proteção está nas Regras). Se restringir a chave por site, inclua
  `esj24122017-cyber.github.io`, `appassets.androidplatform.net` e `tauri.localhost`; o mais simples é não restringir.
- Login por e-mail/senha não precisa cadastrar domínios autorizados.
- Quem esquecer a senha usa "Esqueci a senha" na tela de login.
